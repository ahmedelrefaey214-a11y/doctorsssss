interface UserAvatarProps {
  photoURL?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const UserAvatar = ({ photoURL, name, size = 'md', className = '' }: UserAvatarProps) => {
  const sizeClasses = {
    sm: 'w-10 h-10 text-sm',
    md: 'w-14 h-14 text-lg',
    lg: 'w-20 h-20 text-2xl'
  };

  return (
    <div className={`${sizeClasses[size]} rounded-xl bg-accent flex items-center justify-center font-bold text-accent-foreground shrink-0 overflow-hidden ${className}`}>
      {photoURL ? (
        <img 
          src={photoURL} 
          alt={name} 
          className="w-full h-full object-cover"
          onError={(e) => {
            // If image fails to load, show initials
            e.currentTarget.style.display = 'none';
            const parent = e.currentTarget.parentElement;
            if (parent) {
              parent.innerHTML = name.charAt(0).toUpperCase();
            }
          }}
        />
      ) : (
        name.charAt(0).toUpperCase()
      )}
    </div>
  );
};

export default UserAvatar;
