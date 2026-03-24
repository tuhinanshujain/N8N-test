import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { AccountsPageShell } from "./AccountsPageShell";

const meta: Meta<typeof AccountsPageShell> = {
  title: "Pages/Accounts/AccountsPageShell",
  component: AccountsPageShell,
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={["/admin/accounts"]}>
        <Routes>
          <Route
            path="/admin/accounts"
            element={
              <Story>
                <Outlet />
              </Story>
            }
          >
            <Route index element={<div className="rounded-2xl border border-slate-200 bg-white p-6">Accounts dashboard content</div>} />
            <Route path="transactions" element={<div className="rounded-2xl border border-slate-200 bg-white p-6">Accounts transactions content</div>} />
            <Route path="invoices" element={<div className="rounded-2xl border border-slate-200 bg-white p-6">Accounts invoices content</div>} />
            <Route path="cash-bank" element={<div className="rounded-2xl border border-slate-200 bg-white p-6">Cash &amp; bank content</div>} />
            <Route path="settings" element={<div className="rounded-2xl border border-slate-200 bg-white p-6">Accounts settings content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof AccountsPageShell>;

export const Default: Story = {
  args: {},
};

