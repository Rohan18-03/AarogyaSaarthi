import React from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import {
  FileTextIcon,
  BellIcon,
  UsersIcon,
  SettingsIcon,
} from '@/components/icons/HealthcareIcons';
import { MoreVertical, User } from 'lucide-react';

interface OverflowMenuProps {
  onNavigate: (tab: string) => void;
}

const OverflowMenu: React.FC<OverflowMenuProps> = ({ onNavigate }) => {
  const menuItems = [
    { icon: <FileTextIcon className="w-4 h-4" />, label: 'Records', tab: 'records' },
    { icon: <BellIcon className="w-4 h-4" />, label: 'Reminders', tab: 'reminders' },
    { icon: <UsersIcon className="w-4 h-4" />, label: 'Family', tab: 'family' },
    { icon: <User className="w-4 h-4" />, label: '3D Model', tab: '3d-model' },
    { icon: <SettingsIcon className="w-4 h-4" />, label: 'Profile', tab: 'profile' },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm">
          <MoreVertical className="w-5 h-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {menuItems.map((item) => (
          <DropdownMenuItem
            key={item.tab}
            onClick={() => onNavigate(item.tab)}
            className="flex items-center gap-3 py-2.5 cursor-pointer"
          >
            <span className="text-muted-foreground">{item.icon}</span>
            <span className="font-medium">{item.label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default OverflowMenu;
