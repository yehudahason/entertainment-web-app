import { asset } from '../features/catalog';

export function SearchBar({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <form role="search" className="search-bar flex items-center" onSubmit={(event) => event.preventDefault()}>
      <img src={asset('assets/icon-search.svg')} width="32" height="32" alt="" />
      <label className="sr-only" htmlFor="show-search">{placeholder}</label>
      <input id="show-search" type="search" className="min-w-0 flex-1 bg-transparent" placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} autoComplete="off" />
    </form>
  );
}
