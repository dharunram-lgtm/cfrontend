const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const http = require('http');

// Server configuration
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/civic_db';
const JWT_SECRET = process.env.JWT_SECRET || 'civic-connect-secret-key-12345';
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

const app = express();

// Middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cookieParser());
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));

// MongoDB Connection
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log(`Connected to MongoDB at ${MONGO_URI}`);
    seedDatabase();
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
  });

// --- Database Schemas & Models ---

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, default: '' },
  password: { type: String, required: true },
  role: { type: String, enum: ['Citizen', 'Staff', 'Admin', 'Super Admin'], default: 'Citizen' },
  department: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);

const DepartmentSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  categories: [{ type: String }]
});

const Department = mongoose.model('Department', DepartmentSchema);

const ComplaintSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, default: 'Roads' },
  severity: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  status: { type: String, enum: ['Pending', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Closed', 'Rejected'], default: 'Pending' },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    address: { type: String, default: '' }
  },
  images: [{ type: String }], // Array of base64 strings
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rating: { type: Number, default: 0 },
  feedback: { type: String, default: '' },
  aiTags: [{ type: String }],
  aiConfidence: { type: Number, default: 0 },
  statusHistory: [{
    status: { type: String, required: true },
    note: { type: String, default: '' },
    updatedAt: { type: Date, default: Date.now },
    updatedBy: {
      name: { type: String },
      role: { type: String }
    }
  }],
  upvotes: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const Complaint = mongoose.model('Complaint', ComplaintSchema);

const NotificationSchema = new mongoose.Schema({
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

const Notification = mongoose.model('Notification', NotificationSchema);

// --- Database Seeding ---
async function seedDatabase() {
  try {
    // Check if users exist
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('Seeding default users...');
      const salt = await bcrypt.genSalt(10);

      const citizenPassword = await bcrypt.hash('CitizenPassword123', salt);
      const staffPassword = await bcrypt.hash('StaffPassword123', salt);
      const adminPassword = await bcrypt.hash('AdminPassword123', salt);

      await User.create([
        {
          name: 'Demo Citizen',
          email: 'citizen@gmail.com',
          phone: '+1 (555) 019-2834',
          password: citizenPassword,
          role: 'Citizen'
        },
        {
          name: 'Officer John',
          email: 'staff@civiccare.org',
          phone: '+1 (555) 012-3456',
          password: staffPassword,
          role: 'Staff',
          department: 'Roads'
        },
        {
          name: 'Admin Supervisor',
          email: 'admin@civiccare.org',
          phone: '+1 (555) 999-8888',
          password: adminPassword,
          role: 'Admin'
        }
      ]);
      console.log('Users seeded successfully!');
    }

    // Check if departments exist
    const deptCount = await Department.countDocuments();
    if (deptCount === 0) {
      console.log('Seeding default departments...');
      await Department.create([
        { name: 'Roads', categories: ['Pothole', 'Streetlight', 'Road Damage'] },
        { name: 'Water', categories: ['Leakage', 'Low Pressure', 'Contamination'] },
        { name: 'Electricity', categories: ['Power Outage', 'Sparking', 'Meter Issue'] }
      ]);
      console.log('Departments seeded successfully!');
    }
  } catch (err) {
    console.error('Error seeding database:', err);
  }
}

// --- Middleware: Verify Authenticated User ---
const authMiddleware = async (req, res, next) => {
  try {
    const token = req.cookies.token || (req.headers.authorization && req.headers.authorization.split(' ')[1]);
    if (!token) {
      return res.status(401).json({ message: 'No authentication token provided. Please log in.' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User not found or session invalid.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Authentication expired or invalid.' });
  }
};

// --- API Route Handlers ---

// 1. Auth Endpoint Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role: 'Citizen'
    });

    const token = jwt.sign({ userId: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, { httpOnly: true, secure: false, maxAge: 7 * 24 * 60 * 60 * 1000 });

    const userObj = user.toObject();
    delete userObj.password;

    return res.status(201).json({ user: userObj, message: 'Registration successful!' });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ message: 'Server error during registration.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    const token = jwt.sign({ userId: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, { httpOnly: true, secure: false, maxAge: 7 * 24 * 60 * 60 * 1000 });

    const userObj = user.toObject();
    delete userObj.password;

    return res.json({ user: userObj, message: 'Login successful!' });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Server error during login.' });
  }
});

app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('token');
  return res.json({ message: 'Logged out successfully.' });
});

app.get('/api/auth/profile', authMiddleware, (req, res) => {
  return res.json({ user: req.user });
});

// Helper for calling AI microservice
const callAiService = (text, imageBase64) => {
  return new Promise((resolve) => {
    const data = JSON.stringify({
      text: text || '',
      image: imageBase64 || ''
    });

    const url = new URL(`${AI_SERVICE_URL}/analyze`);
    const options = {
      hostname: url.hostname,
      port: url.port || 80,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      },
      timeout: 5000 // 5 seconds timeout
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          if (res.statusCode === 200) {
            resolve(JSON.parse(body));
          } else {
            console.error('AI Service returned non-200 status:', res.statusCode);
            resolve(null);
          }
        } catch (e) {
          console.error('Failed to parse AI service response:', e);
          resolve(null);
        }
      });
    });

    req.on('error', (err) => {
      console.error('AI Service communication error:', err.message);
      resolve(null);
    });

    req.on('timeout', () => {
      console.error('AI Service connection timed out.');
      req.destroy();
      resolve(null);
    });

    req.write(data);
    req.end();
  });
};

// 2. Complaint Routes
app.get('/api/complaints', authMiddleware, async (req, res) => {
  try {
    let query = {};

    // Role-based visibility
    if (req.user.role === 'Citizen') {
      // Citizens see their own complaints
      query = { submittedBy: req.user._id };
    } else if (req.user.role === 'Staff') {
      // Staff see complaints assigned to them, or unclaimed in their department
      query = {
        $or: [
          { assignedTo: req.user._id },
          { category: req.user.department, assignedTo: { $exists: false } },
          { category: req.user.department, assignedTo: null }
        ]
      };
    }

    const complaints = await Complaint.find(query)
      .populate('submittedBy', 'name email role')
      .populate('assignedTo', 'name email role department')
      .sort({ createdAt: -1 });

    return res.json(complaints);
  } catch (err) {
    console.error('Get complaints error:', err);
    return res.status(500).json({ message: 'Server error retrieving complaints.' });
  }
});

app.post('/api/complaints', authMiddleware, async (req, res) => {
  try {
    const { title, description, category, images, location } = req.body;
    if (!title || !description || !location) {
      return res.status(400).json({ message: 'Title, description, and location are required.' });
    }

    // Default heuristics / local fallback
    let predictedCategory = category || 'Roads';
    let predictedSeverity = 'Medium';
    let tags = [];
    let confidence = 0.5;

    // Local heuristics for text classification if AI microservice doesn't run
    const lowerDesc = description.toLowerCase() + ' ' + title.toLowerCase();
    if (lowerDesc.includes('pothole') || lowerDesc.includes('road') || lowerDesc.includes('street') || lowerDesc.includes('pavement')) {
      predictedCategory = 'Roads';
      tags.push('road-infrastructure');
      if (lowerDesc.includes('danger') || lowerDesc.includes('accident') || lowerDesc.includes('severe')) {
        predictedSeverity = 'High';
      }
    } else if (lowerDesc.includes('water') || lowerDesc.includes('leak') || lowerDesc.includes('drain') || lowerDesc.includes('pipe')) {
      predictedCategory = 'Water';
      tags.push('utility-water');
    } else if (lowerDesc.includes('wire') || lowerDesc.includes('power') || lowerDesc.includes('electricity') || lowerDesc.includes('spark')) {
      predictedCategory = 'Electricity';
      tags.push('electricity-hazard');
      if (lowerDesc.includes('spark') || lowerDesc.includes('fire')) {
        predictedSeverity = 'Critical';
      }
    }

    // Call AI Microservice for prediction
    const firstImage = (images && images.length > 0) ? images[0] : null;
    const aiPrediction = await callAiService(description, firstImage);

    if (aiPrediction) {
      console.log('AI Microservice Prediction received:', aiPrediction);
      if (aiPrediction.category) predictedCategory = aiPrediction.category;
      if (aiPrediction.severity) predictedSeverity = aiPrediction.severity;
      if (aiPrediction.tags) tags = aiPrediction.tags;
      if (aiPrediction.confidence) confidence = aiPrediction.confidence;
    }

    const complaint = await Complaint.create({
      title,
      description,
      category: predictedCategory,
      severity: predictedSeverity,
      status: 'Pending',
      location: {
        lat: Number(location.lat),
        lng: Number(location.lng),
        address: location.address || ''
      },
      images: images || [],
      submittedBy: req.user._id,
      aiTags: tags,
      aiConfidence: confidence,
      statusHistory: [{
        status: 'Pending',
        note: 'Complaint registered successfully.',
        updatedAt: new Date(),
        updatedBy: {
          name: req.user.name,
          role: req.user.role
        }
      }]
    });

    // Notify admins about new complaint
    const adminUsers = await User.find({ role: 'Admin' });
    for (const admin of adminUsers) {
      await Notification.create({
        message: `New civic report registered: "${title}" in category "${predictedCategory}"`,
        user: admin._id
      });
    }

    const populatedComplaint = await Complaint.findById(complaint._id)
      .populate('submittedBy', 'name email role')
      .populate('assignedTo', 'name email role department');

    return res.status(201).json(populatedComplaint);
  } catch (err) {
    console.error('Create complaint error:', err);
    return res.status(500).json({ message: 'Server error submitting complaint.' });
  }
});

app.post('/api/complaints/:id/rate', authMiddleware, async (req, res) => {
  try {
    const { rating, feedbackText } = req.body;
    if (rating === undefined) {
      return res.status(400).json({ message: 'Rating value is required.' });
    }

    const complaint = await Complaint.findById(req.api_id || req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    complaint.rating = Number(rating);
    complaint.feedback = feedbackText || '';
    await complaint.save();

    return res.json({ message: 'Feedback submitted successfully.', complaint });
  } catch (err) {
    console.error('Rate complaint error:', err);
    return res.status(500).json({ message: 'Server error rating complaint.' });
  }
});

app.put('/api/complaints/:id/status', authMiddleware, async (req, res) => {
  try {
    const { status, statusNote } = req.body;
    if (!status) {
      return res.status(400).json({ message: 'New status is required.' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    complaint.status = status;
    complaint.statusHistory.push({
      status,
      note: statusNote || `Status updated to ${status}.`,
      updatedAt: new Date(),
      updatedBy: {
        name: req.user.name,
        role: req.user.role
      }
    });

    await complaint.save();

    // Create notifications
    await Notification.create({
      message: `Your report status updated to: "${status}"`,
      user: complaint.submittedBy
    });

    const populated = await Complaint.findById(complaint._id)
      .populate('submittedBy', 'name email role')
      .populate('assignedTo', 'name email role department');

    return res.json(populated);
  } catch (err) {
    console.error('Update complaint status error:', err);
    return res.status(500).json({ message: 'Server error updating complaint status.' });
  }
});

app.put('/api/complaints/:id/assign', authMiddleware, async (req, res) => {
  try {
    const { assigneeId } = req.body;
    if (!assigneeId) {
      return res.status(400).json({ message: 'Assignee user ID is required.' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    const staffMember = await User.findById(assigneeId);
    if (!staffMember || staffMember.role !== 'Staff') {
      return res.status(400).json({ message: 'Invalid assignee ID. Must be a staff user.' });
    }

    complaint.assignedTo = staffMember._id;
    complaint.status = 'Assigned';
    complaint.statusHistory.push({
      status: 'Assigned',
      note: `Assigned to civic department staff ${staffMember.name}.`,
      updatedAt: new Date(),
      updatedBy: {
        name: req.user.name,
        role: req.user.role
      }
    });

    await complaint.save();

    // Notify staff
    await Notification.create({
      message: `New civic complaint assigned to you: "${complaint.title}"`,
      user: staffMember._id
    });

    // Notify citizen
    await Notification.create({
      message: `Your report has been assigned to Officer "${staffMember.name}"`,
      user: complaint.submittedBy
    });

    const populated = await Complaint.findById(complaint._id)
      .populate('submittedBy', 'name email role')
      .populate('assignedTo', 'name email role department');

    return res.json({ message: 'Complaint assigned successfully.', complaint: populated });
  } catch (err) {
    console.error('Assign complaint error:', err);
    return res.status(500).json({ message: 'Server error assigning complaint.' });
  }
});

// 3. Admin / Dashboard Endpoints
app.get('/api/admin/stats', authMiddleware, async (req, res) => {
  try {
    // 1. Counters
    const allComplaints = await Complaint.find({});
    const counters = {
      Pending: 0,
      Assigned: 0,
      'In Progress': 0,
      Resolved: 0,
      Closed: 0,
      Rejected: 0
    };

    allComplaints.forEach(c => {
      if (counters[c.status] !== undefined) {
        counters[c.status]++;
      } else {
        // Fallback or mapped
        if (c.status === 'Under Review') counters.Pending++;
      }
    });

    // 2. Average resolution time
    // Let's compute average hours from submission to resolution
    let totalResolutionTime = 0;
    let resolvedCount = 0;

    allComplaints.forEach(c => {
      if (['Resolved', 'Closed'].includes(c.status)) {
        const resolvedEvent = c.statusHistory.find(h => ['Resolved', 'Closed'].includes(h.status));
        if (resolvedEvent) {
          const diffMs = resolvedEvent.updatedAt - c.createdAt;
          totalResolutionTime += diffMs / (1000 * 60 * 60); // in hours
          resolvedCount++;
        }
      }
    });

    const averageResolutionTimeHours = resolvedCount > 0 ? Number((totalResolutionTime / resolvedCount).toFixed(1)) : 0;

    // 3. Category stats (department stats)
    const categoryCounts = {};
    allComplaints.forEach(c => {
      categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
    });

    const categoryStats = Object.keys(categoryCounts).map(cat => ({
      category: cat,
      count: categoryCounts[cat]
    }));

    // 4. Staff list
    const staff = await User.find({ role: 'Staff' }).select('name email role department');

    return res.json({
      counters,
      categoryStats,
      averageResolutionTimeHours,
      staff
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    return res.status(500).json({ message: 'Server error retrieving statistics.' });
  }
});

app.get('/api/admin/departments', authMiddleware, async (req, res) => {
  try {
    const depts = await Department.find({});
    return res.json(depts);
  } catch (err) {
    console.error('Get departments error:', err);
    return res.status(500).json({ message: 'Server error retrieving departments.' });
  }
});

app.post('/api/admin/departments', authMiddleware, async (req, res) => {
  try {
    const { name, categories } = req.body;
    if (!name || !categories) {
      return res.status(400).json({ message: 'Department name and categories are required.' });
    }

    const dept = await Department.create({ name, categories });
    return res.status(201).json(dept);
  } catch (err) {
    console.error('Create department error:', err);
    return res.status(500).json({ message: 'Server error creating department.' });
  }
});

app.get('/api/admin/notifications', authMiddleware, async (req, res) => {
  try {
    const notifs = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    return res.json(notifs);
  } catch (err) {
    console.error('Get notifications error:', err);
    return res.status(500).json({ message: 'Server error retrieving notifications.' });
  }
});

app.put('/api/admin/notifications/:id/read', authMiddleware, async (req, res) => {
  try {
    const notif = await Notification.findById(req.params.id);
    if (!notif) {
      return res.status(404).json({ message: 'Notification not found.' });
    }

    notif.read = true;
    await notif.save();

    return res.json({ message: 'Notification marked as read.', notification: notif });
  } catch (err) {
    console.error('Mark notification read error:', err);
    return res.status(500).json({ message: 'Server error marking notification as read.' });
  }
});

// App listener
app.listen(PORT, () => {
  console.log(`Smart Civic Express Server listening on port ${PORT}`);
});
