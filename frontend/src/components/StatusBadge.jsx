const StatusBadge = ({ status }) => {
  const statusStyles = {
    Pending: 'bg-warning text-dark',
    Approved: 'bg-success',
    Rejected: 'bg-danger',
  };

  return (
    <span className={`badge ${statusStyles[status] || 'bg-secondary'}`}>
      {status}
    </span>
  );
};

export default StatusBadge;