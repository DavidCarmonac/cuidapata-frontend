import Modal from './Modal';

export default function ConfirmDialog({ titulo, mensaje, textoConfirmar = 'Confirmar', peligro, onConfirmar, onCerrar }) {
  return (
    <Modal titulo={titulo} onCerrar={onCerrar}>
      <p style={{ marginBottom: 20, lineHeight: 1.5 }}>{mensaje}</p>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
        <button className="btn btn-suave" onClick={onCerrar}>
          Cancelar
        </button>
        <button className={`btn ${peligro ? 'btn-peligro' : 'btn-primario'}`} onClick={onConfirmar}>
          {textoConfirmar}
        </button>
      </div>
    </Modal>
  );
}
