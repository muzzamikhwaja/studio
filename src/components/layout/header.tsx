import type { FC } from 'react';

const Header: FC = () => {
  return (
    <header className="bg-primary text-primary-foreground shadow-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <h1 className="text-xl font-bold tracking-tight">Lead Nurture AI</h1>
        {/* Add navigation or user profile elements here if needed */}
      </div>
    </header>
  );
};

export default Header;
