import { IconX } from './Icons';

export default function Modal({ titulo, onCerrar, children }) {
  return (
    <div className="modal-overlay" onClick={onCerrar}>
      <div className="modal-caja" onClick={(e) => e.stopPropagation()}>
        <div className="modal-cabecera">
          <h3>{titulo}</h3>
          <button className="modal-cerrar" onClick={onCerrar} aria-label="Cerrar">
            <IconX width={15} height={15} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
