import { useState } from 'react';

export function AddTestMembersButton() {
  const [isLoading, setIsLoading] = useState(false);

  const handleAddTestMembers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/workspace/add-test-members', {
        method: 'POST',
      });
      const data = await response.json();
      
      if (data.success) {
        alert('Test members added successfully!');
        // Reload the page to see the changes
        window.location.reload();
      } else {
        alert('Error adding test members: ' + data.message);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error adding test members');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleAddTestMembers}
      disabled={isLoading}
      className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-blue-300"
    >
      {isLoading ? 'Adding...' : 'Add Test Members'}
    </button>
  );
} 