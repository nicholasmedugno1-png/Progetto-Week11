import { type SubmitEvent, useEffect, useState } from "react";
import { Button, Form, InputGroup } from "react-bootstrap";
import { Search, X } from "react-bootstrap-icons";
import { useNavigate, useSearchParams } from "react-router";

interface SearchBarProps {
  placeholder?: string;
}

export function SearchBar({
  placeholder = "Cosa vuoi ascoltare?",
}: SearchBarProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentQuery = searchParams.get("q") ?? "";
  const [value, setValue] = useState(currentQuery);

  useEffect(() => {
    setValue(currentQuery);
  }, [currentQuery]);

  function handleClear() {
    setValue("");
    if (currentQuery) {
      navigate("/");
    }
  }

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = value.trim();

    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/");
    }
  }

  return (
    <Form onSubmit={handleSubmit} className="w-100">
      <InputGroup size="sm">
        <InputGroup.Text className="bg-black border-secondary text-secondary">
          <Search size={14} />
        </InputGroup.Text>

        <Form.Control
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          aria-label="Cerca brani, artisti o album"
          className={`search-input bg-black text-light border-secondary shadow-none reset-input ${
            value ? "border-end-0" : ""
          }`}
        />

        {value && (
          <Button
            type="button"
            variant="link"
            onClick={handleClear}
            aria-label="Svuota ricerca"
            className="bg-black text-success border border-secondary border-start-0 border-end-0 rounded-0 d-flex align-items-center px-2 shadow-none text-decoration-none fw-bold"
          >
            <X size={16} />
          </Button>
        )}

        <Button type="submit" variant="success" className="px-2 fw-semibold">
          Cerca
        </Button>
      </InputGroup>
    </Form>
  );
}