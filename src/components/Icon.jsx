import React from 'react';
import {
  BarChart3, Users, Phone, MessageSquare, Settings, Bot, Mic, Play, Pause, X,
  Search, ChevronDown, ChevronUp, Clock, Info, Check, Edit, Trash, Plus,
  Download, Upload, RefreshCw, Home, Activity, Zap, Globe
} from 'lucide-react';

const iconMap = {
  close: X,
  x: X,
  mic: Mic,
  play: Play,
  pause: Pause,
  info: Info,
  clock: Clock,
  check: Check,
  edit: Edit,
  search: Search,
  down: ChevronDown,
  up: ChevronUp,
  bolt: Zap,
  bot: Bot,
  phone: Phone,
  chart: BarChart3,
  analytics: BarChart3,
  home: Home,
  activity: Activity,
  globe: Globe,
  plus: Plus,
  trash: Trash,
  download: Download,
  upload: Upload,
  refresh: RefreshCw,
};

const Icon = ({ name, size = 16, color, strokeWidth = 2 }) => {
  const LucideIcon = iconMap[name];
  if (!LucideIcon) return null;
  
  return <LucideIcon size={size} color={color} strokeWidth={strokeWidth} />;
};

export default Icon;