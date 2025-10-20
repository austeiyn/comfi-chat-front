import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { api, ChatRoom } from '@/lib/api';
import { MessageSquare, Plus, Trash2, LogOut, Users } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

const Chat = () => {
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newRoomName, setNewRoomName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!api.isAuthenticated()) {
      navigate('/');
      return;
    }
    loadChatRooms();
  }, [navigate]);

  const loadChatRooms = async () => {
    try {
      const rooms = await api.getChatRooms();
      setChatRooms(rooms);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load chat rooms.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;

    setIsCreating(true);
    try {
      await api.createChatRoom(newRoomName);
      toast({
        title: 'Success',
        description: 'Chat room created successfully.',
      });
      setNewRoomName('');
      setDialogOpen(false);
      loadChatRooms();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create chat room.',
        variant: 'destructive',
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteRoom = async (id: number) => {
    try {
      await api.deleteChatRoom(id);
      toast({
        title: 'Success',
        description: 'Chat room deleted successfully.',
      });
      loadChatRooms();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete chat room.',
        variant: 'destructive',
      });
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
      toast({
        title: 'Goodbye!',
        description: 'Successfully logged out.',
      });
      navigate('/');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Logout failed.',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading chat rooms...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="border-b border-border/50 backdrop-blur-sm bg-card/50 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                Chat Rooms
              </h1>
              <p className="text-xs text-muted-foreground">
                {chatRooms.length} {chatRooms.length === 1 ? 'room' : 'rooms'} available
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={handleLogout}
            className="gap-2 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/50 transition-all duration-300"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Action Bar */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-1">Your Chat Rooms</h2>
              <p className="text-muted-foreground">
                Create and manage your conversation spaces
              </p>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 bg-gradient-to-r from-primary to-primary-glow hover:opacity-90 transition-all duration-300 shadow-[0_4px_12px_-2px_hsla(262,83%,58%,0.3)] hover:shadow-[0_8px_24px_-4px_hsla(262,83%,58%,0.4)]">
                  <Plus className="w-4 h-4" />
                  New Room
                </Button>
              </DialogTrigger>
              <DialogContent>
                <form onSubmit={handleCreateRoom}>
                  <DialogHeader>
                    <DialogTitle>Create New Chat Room</DialogTitle>
                    <DialogDescription>
                      Enter a name for your new chat room.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="py-4">
                    <Label htmlFor="roomName">Room Name</Label>
                    <Input
                      id="roomName"
                      placeholder="e.g., General Discussion"
                      value={newRoomName}
                      onChange={(e) => setNewRoomName(e.target.value)}
                      className="mt-2"
                      required
                    />
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={isCreating}>
                      {isCreating ? 'Creating...' : 'Create Room'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Chat Rooms Grid */}
          {chatRooms.length === 0 ? (
            <Card className="text-center py-16 shadow-[var(--shadow-card)] border-border/50">
              <CardContent className="space-y-4">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/10 to-primary-glow/10 flex items-center justify-center mx-auto">
                  <Users className="w-10 h-10 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">No chat rooms yet</h3>
                  <p className="text-muted-foreground mb-6">
                    Create your first chat room to get started
                  </p>
                  <Button
                    onClick={() => setDialogOpen(true)}
                    className="gap-2 bg-gradient-to-r from-primary to-primary-glow hover:opacity-90"
                  >
                    <Plus className="w-4 h-4" />
                    Create Your First Room
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {chatRooms.map((room) => (
                <Card
                  key={room.id}
                  className="group hover:shadow-[var(--shadow-hover)] transition-all duration-300 border-border/50 hover:border-primary/30 cursor-pointer"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2 group-hover:text-primary transition-colors">
                          {room.name}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          Room #{room.id}
                        </CardDescription>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteRoom(room.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Button
                      variant="outline"
                      className="w-full group-hover:bg-primary/5 group-hover:border-primary/30 transition-all duration-300"
                    >
                      Open Room
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Chat;
