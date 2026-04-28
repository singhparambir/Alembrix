import useScrollProgress from '../hooks/useScrollProgress.js';

export default function ScrollProgress() {
  const { progress } = useScrollProgress();
  return <div className="pgbar" style={{ width: `${progress * 100}%` }} aria-hidden="true" />;
}
