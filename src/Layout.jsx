import React from "react";
import { LanguageProvider } from "@/components/group/LanguageContext";

export default function Layout({ children, currentPageName }) {
  return (
    <LanguageProvider>
      {children}
    </LanguageProvider>
  );
}