import '../styles/GradientWaves.css';

// Fondo animado de olas con degradado, solo CSS (colores de las variables --waves-*).
export const GradientWaves = ({ className = '' }: { className?: string }) => (
    <div className={`gradient_waves ${className}`.trim()} aria-hidden="true">
        <div className="wave_layer far" />
        <div className="wave_layer mid" />
        <div className="wave_layer near" />
        <div className="wave_layer front" />
    </div>
);
