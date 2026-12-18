import type { ReactNode } from "react";
import { Container } from "react-bootstrap";
import { Sidebar } from "../components/SideBar";
import { PlayerBar } from "./PlayerBar";

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="bg-black text-light min-vh-100 d-flex flex-column overflow-x-hidden">
      <div
        className="d-flex flex-column flex-lg-row flex-grow-1 w-100 min-w-0"
        style={{ paddingBottom: "76px" }}
      >
        <Sidebar />

        <Container
          fluid
          className="px-4 py-4 flex-grow-1 w-100 min-w-0"
        >
          {children}
        </Container>
      </div>

      <PlayerBar />
    </div>
  );
}