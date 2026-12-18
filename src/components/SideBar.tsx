import { Badge, Button, Col, Nav, Row } from "react-bootstrap";
import { Heart, HouseDoor, Spotify } from "react-bootstrap-icons";
import { NavLink } from "react-router";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import { SearchBar } from "./SearchBar";

export function Sidebar() {
  const favoritesCount = useSelector(
    (state: RootState) => state.favorites.items.length
  );

  return (
    <aside className="spotify-sidebar bg-dark border-bottom border-lg-bottom-0 border-lg-end border-secondary px-3 py-2 p-lg-3 flex-shrink-0 d-flex flex-column">
      <div className="d-flex flex-column gap-2 gap-lg-3 flex-grow-1">
        {/* Riga superiore: order-md-* attivo solo su md */}
        <div className="d-flex flex-row flex-lg-column align-items-center align-items-lg-stretch justify-content-between gap-2 gap-lg-3">
          <div className="px-lg-2 d-flex align-items-center gap-2 text-success order-md-1">
            <Spotify size={24} />
            <span className="fw-bold fs-6 fs-lg-5 text-nowrap">Spotify</span>
          </div>

          <Nav className="flex-row flex-lg-column gap-1 flex-nowrap order-md-2">
            <Nav.Link
              as={NavLink}
              to="/"
              end
              className="text-light d-flex align-items-center gap-2 rounded px-2 py-1 py-lg-2 text-nowrap"
            >
              <HouseDoor size={17} />
              <span>Home</span>
            </Nav.Link>

            <Nav.Link
              as={NavLink}
              to="/favorites"
              className="text-light d-flex align-items-center justify-content-lg-between gap-2 rounded px-2 py-1 py-lg-2 text-nowrap"
            >
              <span className="d-flex align-items-center gap-2">
                <Heart size={17} />
                <span>Preferiti</span>
              </span>
              {favoritesCount > 0 && (
                <Badge bg="success" pill>
                  {favoritesCount}
                </Badge>
              )}
            </Nav.Link>
          </Nav>

          {/* Su md (768px - 991px) stanno di fianco a Home/Preferiti; su xs sono nascosti qui e vanno accanto alla search */}
          <div className="d-none d-md-flex d-lg-none flex-row align-items-center gap-2 order-md-3 flex-shrink-0">
            <Button
              variant="light"
              size="sm"
              className="rounded-pill fw-semibold px-2 py-1 text-nowrap"
              style={{ fontSize: "0.7rem", lineHeight: 1.1 }}
            >
              Sign Up
            </Button>
            <Button
              variant="outline-light"
              size="sm"
              className="rounded-pill fw-semibold px-2 py-1 text-nowrap"
              style={{ fontSize: "0.7rem", lineHeight: 1.1 }}
            >
              Login
            </Button>
          </div>
        </div>

        {/* Su xs: SearchBar e bottoni affiancati; da md in su: SearchBar occupa la riga */}
        <Row className="g-2 align-items-center">
          <Col xs={7} sm={8} md={12} lg={12}>
            <SearchBar />
          </Col>

          <Col xs={5} sm={4} className="d-flex d-md-none justify-content-end gap-1">
            <Button
              variant="light"
              size="sm"
              className="rounded-pill fw-semibold px-2 py-1 text-nowrap"
              style={{ fontSize: "0.7rem", lineHeight: 1.1 }}
            >
              Sign Up
            </Button>
            <Button
              variant="outline-light"
              size="sm"
              className="rounded-pill fw-semibold px-2 py-1 text-nowrap"
              style={{ fontSize: "0.7rem", lineHeight: 1.1 }}
            >
              Login
            </Button>
          </Col>
        </Row>

        {/* Blocco in basso visibile solo da lg in su */}
        <div className="d-none d-lg-flex flex-lg-column align-items-lg-start gap-2 mt-lg-auto pt-lg-3">
          <Button
            variant="light"
            size="sm"
            className="w-auto align-self-lg-start rounded-pill fw-semibold px-2 py-1"
            style={{ fontSize: "0.7rem", lineHeight: 1.1 }}
          >
            Sign Up
          </Button>
          <Button
            variant="outline-light"
            size="sm"
            className="w-auto align-self-lg-start rounded-pill fw-semibold px-2 py-1"
            style={{ fontSize: "0.7rem", lineHeight: 1.1 }}
          >
            Login
          </Button>
          <div className="text-lg-start text-secondary small">
            Cookie Policy | Privacy
          </div>
        </div>
      </div>
    </aside>
  );
}