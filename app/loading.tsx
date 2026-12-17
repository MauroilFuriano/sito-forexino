export default function Caricamento() {
  return (
    <div className="caricamento" role="status" aria-label="Caricamento">
      <div className="testata">
        <div>
          <span className="scheletro" style={{ width: 180, height: 13 }} />
          <span className="scheletro" style={{ width: 220, height: 30, marginTop: 6 }} />
        </div>
        <span className="scheletro" style={{ width: 120, height: 32, borderRadius: 99 }} />
      </div>
      <div className="griglia">
        <div className="scheda s12 scheletro-scheda" style={{ height: 300 }} />
        <div className="scheda s3 scheletro-scheda" style={{ height: 96 }} />
        <div className="scheda s3 scheletro-scheda" style={{ height: 96 }} />
        <div className="scheda s3 scheletro-scheda" style={{ height: 96 }} />
        <div className="scheda s3 scheletro-scheda" style={{ height: 96 }} />
      </div>
    </div>
  );
}
