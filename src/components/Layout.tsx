const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-light-primary pb-20 lg:pb-0 lg:pl-[84px] dark:bg-dark-primary">
      <div className="app-backdrop pointer-events-none" aria-hidden="true" />
      <div className="relative z-10 px-4 lg:px-6">{children}</div>
    </main>
  );
};

export default Layout;
