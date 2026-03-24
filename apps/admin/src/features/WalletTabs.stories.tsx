import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import WalletTabs from "./WalletTabs";

const meta: Meta<typeof WalletTabs> = {
  title: "Pages/Wallet/WalletTabs",
  component: WalletTabs,
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={["/admin/wallet"]}>
        <Routes>
          <Route path="/admin/wallet" element={<Story />}>
            <Route index element={<div className="rounded-2xl border border-slate-200 bg-white p-6">Wallet dashboard content</div>} />
            <Route path="transactions" element={<div className="rounded-2xl border border-slate-200 bg-white p-6">Wallet transactions content</div>} />
            <Route path="history" element={<div className="rounded-2xl border border-slate-200 bg-white p-6">Wallet history content</div>} />
            <Route path="withdraw" element={<div className="rounded-2xl border border-slate-200 bg-white p-6">Withdraw funds content</div>} />
            <Route path="settings" element={<div className="rounded-2xl border border-slate-200 bg-white p-6">Wallet settings content</div>} />
            <Route path="reports" element={<div className="rounded-2xl border border-slate-200 bg-white p-6">Wallet reports content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof WalletTabs>;

export const Default: Story = {
  args: {},
};
