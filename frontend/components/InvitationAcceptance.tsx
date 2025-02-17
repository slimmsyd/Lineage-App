const handleAcceptInvitation = async () => {
  try {
    const response = await fetch(`/api/invitations/accept/${token}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId: session?.user?.id,
        email: session?.user?.email,
        relationshipToInviter: relationship
      })
    });

    const data = await response.json();
    console.log("Invitation acceptance response:", data);

    if (data.success) {
      // Handle success
      if (data.pendingNFT) {
        console.log("Pending NFT created");
      }
    }
  } catch (error) {
    console.error("Error accepting invitation:", error);
  }
}; 