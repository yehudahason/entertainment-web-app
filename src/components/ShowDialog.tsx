import { useEffect, useRef } from 'react';
import { asset, type Show } from '../features/catalog';
import { ShowMetadata } from './ShowCard';

export function ShowDialog({ show, onClose }: { show: Show; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return (
    <dialog ref={ref} className="show-dialog bg-panel text-white" aria-labelledby="preview-title" onClose={onClose} onClick={(event) => {
      if (event.target === event.currentTarget) event.currentTarget.close();
    }}>
      <div className="dialog-content">
        <img className="w-full rounded-lg" src={asset(show.thumbnail.regular.large)} alt="" />
        <div className="flex flex-col gap-3">
          <ShowMetadata show={show} />
          <h2 id="preview-title" className="text-2xl font-medium">{show.title}</h2>
          <p className="text-white/75">This is a catalog preview. No video is supplied with this demo.</p>
        </div>
        <button className="primary-button" type="button" onClick={() => ref.current?.close()} autoFocus>Close preview</button>
      </div>
    </dialog>
  );
}
