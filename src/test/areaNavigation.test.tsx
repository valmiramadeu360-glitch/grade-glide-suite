import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AreaNavigation } from "@/components/layout/AreaNavigation";
import Opportunities from "@/pages/Opportunities";

afterEach(cleanup);

describe("navegação das áreas", () => {
  it("abre notícias a partir do Início mantendo o destino existente", () => {
    render(<MemoryRouter initialEntries={["/connect"]}><AreaNavigation /><Routes>
      <Route path="/connect" element={<p>Publicações</p>} />
      <Route path="/news" element={<p>Leitura dos jornais</p>} />
    </Routes></MemoryRouter>);
    fireEvent.click(screen.getByRole("link", { name: "Notícias" }));
    expect(screen.getByText("Leitura dos jornais")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Notícias" })).toHaveAttribute("aria-current", "page");
  });

  it("abre editais reais a partir de Oportunidades", () => {
    render(<MemoryRouter initialEntries={["/opportunities"]}><Routes>
      <Route path="/opportunities" element={<Opportunities />} />
      <Route path="/campus/scholarships" element={<p>Lista de editais</p>} />
    </Routes></MemoryRouter>);
    fireEvent.click(screen.getByRole("link", { name: /Ver editais e bolsas/ }));
    expect(screen.getByText("Lista de editais")).toBeInTheDocument();
  });
});