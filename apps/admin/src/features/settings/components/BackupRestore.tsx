import React from 'react';

const backups = [
  { date: '2025-01-07', time: '02:00 AM', size: '2.4 MB' },
  { date: '2025-01-06', time: '02:00 AM', size: '2.3 MB' },
  { date: '2025-01-05', time: '02:00 AM', size: '2.2 MB' },
  { date: '2025-01-04', time: '02:00 AM', size: '2.1 MB' },
];

const BackupRestore: React.FC = () => {
  return (
    <div className="p-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Backup &amp; Restore</h3>
          <button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm">
            <i className="ri-download-cloud-line mr-2"></i>Create Backup
          </button>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex">
            <i className="ri-information-line text-blue-600 mr-3 mt-0.5"></i>
            <div>
              <h4 className="text-sm font-medium text-blue-800">Automatic Backups</h4>
              <p className="text-sm text-blue-700 mt-1">
                Your data is automatically backed up daily at 2:00 AM UTC. Backups are retained for 30 days.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Recent Backups</h4>
          <div className="space-y-3">
            {backups.map((backup) => (
              <div key={backup.date} className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <i className="ri-file-zip-line text-green-600"></i>
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-900">Backup - {backup.date}</h5>
                      <p className="text-sm text-gray-600">{backup.time} - {backup.size}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="rounded-full font-medium inline-flex items-center bg-green-100 text-green-800 px-2 py-1 text-xs">Completed</span>
                    <button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-2 py-1 text-xs">
                      <i className="ri-download-line mr-2"></i>Download
                    </button>
                    <button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-2 py-1 text-xs">
                      <i className="ri-upload-line mr-2"></i>Restore
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Manual Backup</h4>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <h5 className="font-medium text-gray-900">Export All Data</h5>
                <p className="text-sm text-gray-600 mt-1">Download a complete backup of your account data</p>
              </div>
              <button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm">
                <i className="ri-download-line mr-2"></i>Export Data
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BackupRestore;
