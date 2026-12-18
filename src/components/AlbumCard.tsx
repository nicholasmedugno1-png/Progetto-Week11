import type { ReactNode } from "react";
import { Card } from "react-bootstrap";
import { Link } from "react-router";

export interface AlbumCardData {
  id?: number;
  title: string;
  artist: string;
  coverUrl: string;
}

interface AlbumCardProps {
  album: AlbumCardData;
}

function wrapWithLink(to: string | undefined, content: ReactNode) {
  if (!to) return content;
  return (
    <Link to={to} className="text-decoration-none d-block h-100">
      {content}
    </Link>
  );
}

export function AlbumCard({ album }: AlbumCardProps) {
  const card = (
    <Card bg="dark" text="light" className="h-100 border-0 bg-transparent">
      <Card.Img
        variant="top"
        src={album.coverUrl}
        alt={album.title}
        className="rounded-2 mb-2"
        style={{ aspectRatio: "1 / 1", objectFit: "cover" }}
      />
      <Card.Body className="p-0">
        <Card.Title
          className="small fw-semibold mb-1 text-truncate text-white"
          title={album.title}
        >
          {album.title}
        </Card.Title>
        <Card.Text className="text-secondary small mb-0 text-truncate">
          {album.artist}
        </Card.Text>
      </Card.Body>
    </Card>
  );

  return wrapWithLink(album.id ? `/album/${album.id}` : undefined, card);
}