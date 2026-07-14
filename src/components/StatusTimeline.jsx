import React from 'react';

export default function StatusTimeline({ history = [] }) {
  const getStatusStyle = (status) => {
    switch (status) {
      case 'Pending': 
        return 'bg-tertiary-container text-on-tertiary-container border border-outline-variant';
      case 'Acknowledged': 
      case 'In Progress':
        return 'bg-secondary text-on-secondary border border-outline-variant';
      case 'Resolved': 
      case 'Closed':
        return 'bg-primary text-on-primary border border-outline-variant';
      case 'Rejected': 
        return 'bg-error-container text-on-error-container border border-error/25';
      default: 
        return 'bg-surface-container text-on-surface-variant border border-outline-variant';
    }
  };

  const sortedHistory = [...history].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  return (
    <div className="flow-root text-left">
      <ul className="-mb-8">
        {sortedHistory.map((event, idx) => (
          <li key={event._id || idx}>
            <div className="relative pb-8">
              {idx !== sortedHistory.length - 1 ? (
                <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-outline-variant" aria-hidden="true" />
              ) : null}
              <div className="relative flex space-x-3">
                <div>
                  <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white text-[11px] font-bold ${getStatusStyle(event.status)}`}>
                    {event.status.substring(0, 2).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0 pt-1.5 flex justify-between space-x-4">
                  <div>
                    <p className="text-sm text-on-surface-variant font-medium">
                      Status updated to <span className="font-bold text-primary">{event.status}</span> by{' '}
                      <span className="font-semibold text-on-surface">{event.updatedBy?.name || 'User'}</span>{' '}
                      <span className="text-xs text-on-surface-variant">({event.updatedBy?.role || 'Citizen'})</span>
                    </p>
                    {event.note && (
                      <p className="mt-1 text-sm text-on-surface-variant italic">
                        "{event.note}"
                      </p>
                    )}
                  </div>
                  <div className="text-right text-xs whitespace-nowrap text-on-surface-variant font-mono">
                    {new Date(event.updatedAt).toLocaleString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
        {sortedHistory.length === 0 && (
          <p className="text-sm text-on-surface-variant">No status updates recorded yet.</p>
        )}
      </ul>
    </div>
  );
}
