const PriorityBadge = ({ priority }) => {
  const isUrgent = priority === 'Urgent';

  return (
    <span className={`badge ${isUrgent ? 'bg-danger' : 'bg-success-subtle text-success-emphasis border border-success-subtle'}`}>
      {isUrgent ? '⚠ Urgent' : 'Normal'}
    </span>
  );
};

export default PriorityBadge;