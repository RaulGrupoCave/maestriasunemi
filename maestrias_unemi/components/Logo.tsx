import Image from "next/image";

interface Props {
  onInicio: () => void;
  className?: string;
}

/** Logo de UNEMI (public/logo.svg). Es un botón que lleva a la portada. */
export default function Logo({ onInicio, className = "" }: Props) {
  return (
    <button
      type="button"
      className={`marca-logo ${className}`}
      onClick={onInicio}
      aria-label="UNEMI, Universidad Estatal de Milagro: ir al inicio"
    >
      <Image src="/logo.svg" alt="" width={500} height={200} preload unoptimized />
    </button>
  );
}
