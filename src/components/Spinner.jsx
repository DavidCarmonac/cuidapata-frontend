export default function Spinner({ oscuro, texto }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 24, justifyContent: 'center' }}>
      <div className={`spinner${oscuro ? ' oscuro' : ''}`} />
      {texto && <span style={{ opacity: 0.7, fontSize: '0.9rem' }}>{texto}</span>}
    </div>
  );
}
