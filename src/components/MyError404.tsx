import { Button } from "react-bootstrap";
import { MusicNoteBeamed } from "react-bootstrap-icons";
import { useNavigate } from "react-router";

export function MyError404() {
  const navigate = useNavigate();

  return (
    <div className="d-flex flex-column align-items-center justify-content-center text-center py-5">
      <MusicNoteBeamed size={48} className="text-success mb-3" />

      <h1 className="display-4 fw-bold text-white mb-2">404</h1>
      <p className="text-secondary mb-4">
        La pagina che stai cercando non esiste o è stata spostata.
      </p>

      <Button
        variant="success"
        className="fw-semibold px-4 rounded-pill"
        onClick={() => navigate("/")}
      >
        Torna alla Home
      </Button>
    </div>
  );
}