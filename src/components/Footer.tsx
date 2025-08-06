// src/components/Footer.tsx
export default function Footer() {
  return (
    <footer className="fixed bottom-0 left-0 w-full bg-black text-white py-4 text-center z-50 shadow-inner">
      <p className="text-sm">&copy; {new Date().getFullYear()} Sarmad Blog. All rights reserved.</p>
    </footer>
  );
}
