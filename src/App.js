import React, { useState, useEffect, useRef } from 'react';
import { FileText, Upload, List, Eye, Trash2, Search, Send, Tag, MessageCircle, AlertCircle } from 'lucide-react';

const App = () => {
  // Fix for 'no-undef' ESLint errors when running locally.
  // The code now checks if these global variables exist and provides a default value if not.
  const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
  const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};

  const [view, setView] = useState('list'); // 'list', 'upload', 'view', 'chat'
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadMetadata, setUploadMetadata] = useState({ title: '', tags: '', description: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const chatMessagesEndRef = useRef(null);

  // A simple mock for user ID. In a real app, this would come from authentication.
  const userId = 'user_123';
  const userName = 'Anjali Sharma';

  const scrollToBottom = () => {
    chatMessagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    // Simulating initial data fetch for the document list
    const mockDocuments = [
      { id: 'doc-1', name: 'Vendor Agreement.pdf', size: '2.4 MB', date: '2023-10-26', tags: ['legal', 'vendor'], title: 'Vendor Agreement' },
      { id: 'doc-2', name: 'Quarterly Report.xlsx', size: '1.1 MB', date: '2023-10-24', tags: ['finance', 'report'], title: 'Q3 Financial Report' },
      { id: 'doc-3', name: 'Product Roadmap.pptx', size: '8.7 MB', date: '2023-10-23', tags: ['product', 'planning'], title: 'FY24 Product Roadmap' },
    ];
    setTimeout(() => {
      setDocuments(mockDocuments);
      setIsLoading(false);
    }, 1000);

    // Initial chat message
    setChatMessages([{ sender: 'System', text: 'Welcome to the Document Management Portal! How can I assist you today? You can directly share documents with me here.' }]);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const handleFileUploadFromChat = (file) => {
    if (file) {
      setUploadFile(file);
      setView('upload');
      setChatMessages(prev => [...prev, { sender: userName, text: `Sent file: ${file.name}` }]);
    }
  };

  const handleManualUpload = (e) => {
    e.preventDefault();
    if (uploadFile && uploadMetadata.title) {
      console.log('Uploading file:', uploadFile.name);
      console.log('Metadata:', uploadMetadata);

      const newDoc = {
        id: `doc-${Date.now()}`,
        name: uploadFile.name,
        size: `${(uploadFile.size / 1024 / 1024).toFixed(2)} MB`,
        date: new Date().toISOString().slice(0, 10),
        tags: uploadMetadata.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        title: uploadMetadata.title,
        description: uploadMetadata.description
      };
      setDocuments(prev => [...prev, newDoc]);
      setUploadFile(null);
      setUploadMetadata({ title: '', tags: '', description: '' });
      setView('list');
      setChatMessages(prev => [...prev, { sender: 'System', text: `Successfully uploaded document: ${newDoc.name} with title "${newDoc.title}".` }]);
    } else {
      console.error("Upload failed: File or title is missing.");
    }
  };

  const handleDeleteDocument = (id) => {
    setDocuments(documents.filter(doc => doc.id !== id));
    setChatMessages(prev => [...prev, { sender: 'System', text: `Document with ID ${id} has been deleted.` }]);
  };

  const handleViewDocument = (document) => {
    setSelectedDocument(document);
    setView('view');
  };

  const filteredDocuments = documents.filter(doc =>
    doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (doc.title && doc.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
    doc.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const renderContent = () => {
    switch (view) {
      case 'list':
        return (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Your Documents</h2>
              <div className="relative w-full max-w-sm">
                <input
                  type="text"
                  placeholder="Search by name or tags..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
                />
                <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              </div>
            </div>
            {isLoading ? (
              <p className="text-gray-500 text-center">Loading documents...</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredDocuments.length > 0 ? (
                  filteredDocuments.map((doc) => (
                    <div key={doc.id} className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-shadow p-6 flex flex-col space-y-4">
                      <div className="flex items-center space-x-4">
                        <FileText className="flex-shrink-0 w-12 h-12 text-indigo-500" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-900 truncate">{doc.title}</p>
                          <p className="text-sm text-gray-500 truncate">{doc.name}</p>
                          <p className="text-xs text-gray-400">Uploaded: {doc.date}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 text-sm">
                        {doc.tags.map((tag, index) => (
                          <span key={index} className="bg-gray-200 text-gray-700 rounded-full px-3 py-1 text-xs font-medium">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => handleViewDocument(doc)}
                          className="p-2 rounded-full bg-blue-100 text-blue-600 hover:bg-blue-200 transition-colors"
                          title="View Document"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteDocument(doc.id)}
                          className="p-2 rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
                          title="Delete Document"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center col-span-full">No documents found matching your search. Try a different keyword.</p>
                )}
              </div>
            )}
          </div>
        );
      case 'upload':
        return (
          <div className="p-6 max-w-xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">Upload Document</h2>
            <div className="bg-white rounded-xl shadow-lg p-8">
              <form onSubmit={handleManualUpload} className="space-y-6">
                <div className="space-y-2">
                  <label htmlFor="file-upload" className="block text-sm font-medium text-gray-700">File to Upload:</label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                      <Upload className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="flex text-sm text-gray-600">
                        <label htmlFor="file-upload" className="relative cursor-pointer rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                          <span>Choose a file</span>
                          <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={(e) => setUploadFile(e.target.files[0])} />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      {uploadFile && <p className="text-sm text-gray-500 mt-2">Selected: <span className="font-semibold">{uploadFile.name}</span></p>}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700">Document Title:</label>
                  <input type="text" id="title" value={uploadMetadata.title} onChange={(e) => setUploadMetadata({ ...uploadMetadata, title: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="e.g., Q4 Financial Report" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="tags" className="block text-sm font-medium text-gray-700">Tags (comma-separated):</label>
                  <input type="text" id="tags" value={uploadMetadata.tags} onChange={(e) => setUploadMetadata({ ...uploadMetadata, tags: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="e.g., finance, report, 2023" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description:</label>
                  <textarea id="description" rows="3" value={uploadMetadata.description} onChange={(e) => setUploadMetadata({ ...uploadMetadata, description: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="Add a brief description of the document." />
                </div>
                <div className="mt-4">
                  <button
                    type="submit"
                    disabled={!uploadFile || !uploadMetadata.title}
                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 transition-colors"
                  >
                    Upload Document
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      case 'view':
        return (
          <div className="p-6 max-w-3xl mx-auto">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-gray-800">{selectedDocument.title}</h2>
                <button
                  onClick={() => setView('list')}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors"
                >
                  <List size={18} className="inline mr-1" /> Back to List
                </button>
              </div>
              <div className="text-gray-600 space-y-4">
                <p><strong>Filename:</strong> {selectedDocument.name}</p>
                <p><strong>File Size:</strong> {selectedDocument.size}</p>
                <p><strong>Date Uploaded:</strong> {selectedDocument.date}</p>
                {selectedDocument.description && <p><strong>Description:</strong> {selectedDocument.description}</p>}
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="text-gray-700">Tags:</strong>
                  {selectedDocument.tags.map((tag, index) => (
                    <span key={index} className="bg-indigo-100 text-indigo-700 rounded-full px-3 py-1 text-xs font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="mt-6 border-t pt-6">
                  <p className="text-sm italic text-gray-500 flex items-center">
                    <AlertCircle size={16} className="mr-2 text-yellow-500" />
                    This is a placeholder for a document viewer. For a real application, this would render the document content here (e.g., an embedded PDF or a text preview).
                  </p>
                </div>
              </div>
              <div className="mt-8 flex justify-center space-x-4">
                <button
                  onClick={() => handleDeleteDocument(selectedDocument.id)}
                  className="px-6 py-3 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors shadow-lg"
                >
                  <Trash2 size={16} className="inline mr-2" /> Delete Document
                </button>
              </div>
            </div>
          </div>
        );
      case 'chat':
        return (
          <div className="p-6 h-[calc(100vh-140px)] flex flex-col">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Chat with Document Bot</h2>
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50 rounded-xl shadow-inner mb-4 space-y-4">
              {chatMessages.map((msg, index) => (
                <div key={index} className={`flex ${msg.sender === userName ? 'justify-end' : 'justify-start'}`}>
                  <div className={`p-3 rounded-lg max-w-xs ${msg.sender === userName ? 'bg-indigo-600 text-white' : 'bg-white text-gray-800 border'}`}>
                    {msg.sender !== userName && <span className="block font-semibold text-xs text-gray-500 mb-1">{msg.sender}</span>}
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={chatMessagesEndRef} />
            </div>
            <div className="flex items-center space-x-4 p-4 bg-white rounded-xl shadow-lg">
              <label htmlFor="chat-file-upload" className="cursor-pointer">
                <Upload size={24} className="text-gray-500 hover:text-indigo-600 transition-colors" />
                <input
                  id="chat-file-upload"
                  type="file"
                  className="sr-only"
                  onChange={(e) => handleFileUploadFromChat(e.target.files[0])}
                />
              </label>
              <span className="flex-1 text-gray-500">
                {uploadFile ? `Selected: ${uploadFile.name}` : 'Click the upload icon to send a document'}
              </span>
              <button
                onClick={() => {
                  const message = 'I am ready to upload the file. Please click the upload tab to proceed.';
                  setChatMessages(prev => [...prev, { sender: 'System', text: message }]);
                }}
                className="p-3 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                title="Send Message"
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans antialiased text-gray-900 flex flex-col">
      <div className="container mx-auto p-4 sm:p-6 lg:p-8 flex-1">
        <header className="flex items-center justify-between p-4 bg-white rounded-xl shadow-lg mb-6 sticky top-0 z-10">
          <h1 className="text-2xl font-bold text-gray-800">Digital Document Repository</h1>
          <nav className="flex items-center space-x-4">
            <button
              onClick={() => setView('list')}
              className={`p-3 rounded-full transition-colors ${view === 'list' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
              title="Document List"
            >
              <List size={20} />
            </button>
            <button
              onClick={() => setView('upload')}
              className={`p-3 rounded-full transition-colors ${view === 'upload' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
              title="Upload Document"
            >
              <Upload size={20} />
            </button>
            <button
              onClick={() => setView('chat')}
              className={`p-3 rounded-full transition-colors ${view === 'chat' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
              title="Chat"
            >
              <MessageCircle size={20} />
            </button>
          </nav>
        </header>
        <main className="min-h-[calc(100vh-140px)]">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;
