// The user's profile picture in a circle (or their first letter if they have not added one).
export default function Avatar({ user, size = 40 }) {
  const style = { width: size, height: size, fontSize: Math.round(size * 0.4) };
  if (user?.avatar) return <img className="avatar" style={style} src={user.avatar} alt="" />;
  return <span className="avatar" style={style} aria-hidden="true">{user?.fullName?.trim()?.[0]?.toUpperCase() || 'V'}</span>;
}
