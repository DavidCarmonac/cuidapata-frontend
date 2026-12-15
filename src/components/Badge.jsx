const CLASES = {
  neutra: 'insignia insignia-neutra',
  exito: 'insignia insignia-exito',
  alerta: 'insignia insignia-alerta',
  lila: 'insignia insignia-lila',
  estrella: 'insignia insignia-estrella'
};

export default function Badge({ tipo = 'neutra', icono: Icono, children }) {
  return (
    <span className={CLASES[tipo] || CLASES.neutra}>
      {Icono && <Icono />}
      {children}
    </span>
  );
}
