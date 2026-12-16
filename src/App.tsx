import AppLayout from "@/app/AppLayout";
import WizardPage from "@/features/wizard/WizardPage";

/** Single page: wizard 4 tahap + preview, Pengaturan dan Tentang lewat modal. */
export default function App() {
  return (
    <AppLayout>
      <WizardPage />
    </AppLayout>
  );
}
