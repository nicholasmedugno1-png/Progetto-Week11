import type { ReactNode } from "react";
import { Card } from "react-bootstrap";
import { PersonCircle } from "react-bootstrap-icons";
import { Link } from "react-router";

export interface ArtistCardData {
  id?: number;
  name: string;
  coverUrl?: string;
}

interface ArtistCardProps {
  artist: ArtistCardData;
}

function wrapWithLink(to: string | undefined, content: ReactNode) {
  if (!to) return content;
  return (
    <Link to={to} className="text-decoration-none d-block h-100">
      {content}
    </Link>
  );
}

export function ArtistCard({ artist }: ArtistCardProps) {
  const card = (
    <Card
      bg="dark"
      text="light"
      className="h-100 border-0 bg-transparent text-center p-2"
    >
      {artist.coverUrl ? (
        <Card.Img
          src={artist.coverUrl}
          alt={artist.name}
          className="rounded-circle mx-auto mb-2"
          style={{
            width: "120px",
            height: "120px",
            objectFit: "cover",
          }}
        />
      ) : (
        <PersonCircle size={120} className="text-secondary mx-auto mb-2" />
      )}

      <Card.Body className="p-0">
        <Card.Title className="small fw-semibold mb-1 text-truncate text-white">
          {artist.name}
        </Card.Title>
        <Card.Text className="text-secondary small mb-0">
          Artista
        </Card.Text>
      </Card.Body>
    </Card>
  );

  return wrapWithLink(artist.id ? `/artist/${artist.id}` : undefined, card);
}