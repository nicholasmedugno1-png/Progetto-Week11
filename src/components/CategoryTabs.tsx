import { useState } from "react";
import { Button } from "react-bootstrap";

const CATEGORIES = [
  "Tutti",
  "Podcast",
  "Thriller",
  "Live",
  "Classifiche",
  "Mood",
];

export function CategoryTabs() {
  const [active, setActive] = useState("Tutti");

  return (
    <div
      className="d-flex align-items-center flex-nowrap gap-2 overflow-x-auto pb-2 mb-4"
      style={{ scrollbarWidth: "none" }}
    >
      {CATEGORIES.map((category) => {
        const isActive = category === active;

        return (
          <Button
            key={category}
            type="button"
            size="sm"
            variant={isActive ? "success" : "dark"}
            className={`rounded-pill px-3 py-1 fw-semibold text-nowrap flex-shrink-0 border ${
              isActive
                ? "border-success text-white"
                : "border-secondary text-light"
            }`}
            onClick={() => setActive(category)}
          >
            {category}
          </Button>
        );
      })}
    </div>
  );
}