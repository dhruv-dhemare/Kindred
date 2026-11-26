export default function Rating({ value = 0, onChange, editable = false }) {
  return <div className={`rating ${editable ? 'editable' : ''}`} aria-label={`Rating ${value} out of 5`}>
    {[1, 2, 3, 4, 5].map(star => <button key={star} type="button" className={star <= value ? 'filled' : ''} onClick={() => editable && onChange(star)} disabled={!editable}>★</button>)}
  </div>;
}
