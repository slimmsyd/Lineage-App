interface TraditionalTreeProps {
  members: any[];
  relationships: any[];
  currentMember: string;
  onMemberClick: (id: string) => void;
  className?: string;
}

export function TraditionalTree({ members, relationships, currentMember, onMemberClick, className }: TraditionalTreeProps) {
  return (
    <div className={className}>
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">Traditional tree view coming soon...</p>
      </div>
    </div>
  );
} 