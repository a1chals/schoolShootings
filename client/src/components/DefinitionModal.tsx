import React from 'react';

interface DefinitionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DefinitionModal: React.FC<DefinitionModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div 
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={onClose}
        />

        {/* Modal panel */}
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 sm:mx-0 sm:h-10 sm:w-10">
                <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  About This Data
                </h3>
                <div className="mt-4 space-y-4 text-sm text-gray-600">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Data Source</h4>
                    <p>
                      Data is sourced from <strong>The Trace Data Hub</strong>, a comprehensive database 
                      of gun violence incidents in the United States.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Definition</h4>
                    <p>
                      This tracker displays <strong>school-adjacent shootings</strong> - incidents that 
                      occurred within <strong>500 yards</strong> of K-12 schools, covering data from 
                      <strong>2015 to present</strong>.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Important Note</h4>
                    <p>
                      Incident counts and statistics depend on this specific definition. Different 
                      organizations may use different criteria for what constitutes a "school shooting" 
                      or "school-related incident."
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Data Fields</h4>
                    <ul className="list-disc list-inside space-y-1">
                      <li><strong>Date:</strong> When the incident occurred</li>
                      <li><strong>Location:</strong> State, city, and county</li>
                      <li><strong>Casualties:</strong> Number of people killed and injured</li>
                      <li><strong>Source:</strong> Original reporting source</li>
                      <li><strong>Notes:</strong> Additional incident details</li>
                    </ul>
                  </div>

                  <div className="bg-yellow-50 p-3 rounded-md">
                    <p className="text-yellow-800">
                      <strong>Disclaimer:</strong> This data is provided for informational purposes only. 
                      While efforts are made to ensure accuracy, users should verify information 
                      independently for critical applications.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              onClick={onClose}
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
            >
              Got it
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DefinitionModal; 