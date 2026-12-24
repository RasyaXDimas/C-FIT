export function AppHeader({ isAdmin }: { isAdmin: boolean }) {
  return <header>{isAdmin ? 'Admin' : 'C-FIT'}</header>;
}
