"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { getAccessToken } from '@/lib/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  User,
  CreditCard,
  Calendar,
  FileText,
  Settings,
  Mail,
  Phone,
  Clock,
  Edit,
  Save,
  X,
  Lock,
  CheckCircle2,
  XCircle,
  Loader2,
  Eye,
  EyeOff,
} from 'lucide-react';

interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  avatar: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  role: {
    id: string;
    name: string;
    displayName: string;
  };
}

interface Subscription {
  id: string;
  tier: string;
  status: string;
  startDate: string;
  endDate: string | null;
  autoRenew: boolean;
}

interface Payment {
  id: string;
  amount: number;
  provider: string;
  status: string;
  createdAt: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, isLoading: isAuthLoading, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState(searchParams?.get('tab') || 'overview');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.replace('/login?from=/profile');
      return;
    }

    if (isAuthenticated) {
      const tab = searchParams?.get('tab') || 'overview';
      setActiveTab(tab);
      loadUserData();
    }
  }, [isAuthenticated, isAuthLoading, router, searchParams]);

  const loadUserData = async () => {
    try {
      const token = getAccessToken();
      if (!token) return;

      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

      const userResponse = await fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (userResponse.ok) {
        const userData = await userResponse.json();
        setUserProfile(userData);
        setEditForm({
          firstName: userData.firstName || '',
          lastName: userData.lastName || '',
          email: userData.email || '',
          phone: userData.phone || '',
        });
      }

      const subResponse = await fetch(`${API_URL}/subscriptions/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (subResponse.ok) {
        const text = await subResponse.text();
        const subData = text ? JSON.parse(text) : null;
        setSubscription(subData);
      }

      const paymentsResponse = await fetch(`${API_URL}/payments/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (paymentsResponse.ok) {
        const paymentsData = await paymentsResponse.json();
        setPayments(Array.isArray(paymentsData) ? paymentsData : paymentsData.data || paymentsData.payments || []);
      }

      const postsResponse = await fetch(`${API_URL}/community/posts/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (postsResponse.ok) {
        const postsData = await postsResponse.json();
        setPosts(Array.isArray(postsData) ? postsData : postsData.data || postsData.posts || []);
      }

      const eventsResponse = await fetch(`${API_URL}/events?upcoming=true&limit=10`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (eventsResponse.ok) {
        const eventsData = await eventsResponse.json();
        setEvents(Array.isArray(eventsData) ? eventsData : eventsData.events || []);
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
      setErrorMessage('Failed to load profile. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const token = getAccessToken();
      if (!token) {
        setErrorMessage('Not authenticated. Please login again.');
        return;
      }

      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const response = await fetch(`${API_URL}/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          firstName: editForm.firstName,
          lastName: editForm.lastName,
          phone: editForm.phone,
        }),
      });

      if (response.ok) {
        setSuccessMessage('Profile updated successfully!');
        await loadUserData();
        await refreshUser();
        setIsEditing(false);
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        const error = await response.json();
        setErrorMessage(error.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Failed to update profile:', error);
      setErrorMessage('Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async () => {
    setIsSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setErrorMessage('New passwords do not match');
      setIsSaving(false);
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setErrorMessage('Password must be at least 8 characters long');
      setIsSaving(false);
      return;
    }

    try {
      const token = getAccessToken();
      if (!token) {
        setErrorMessage('Not authenticated. Please login again.');
        return;
      }

      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const response = await fetch(`${API_URL}/users/change-password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });

      if (response.ok) {
        setSuccessMessage('Password changed successfully!');
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setIsChangingPassword(false);
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        const error = await response.json();
        setErrorMessage(error.message || 'Failed to change password');
      }
    } catch (error) {
      console.error('Failed to change password:', error);
      setErrorMessage('Failed to change password. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isAuthLoading || isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Skeleton className="h-10 w-64 mb-6" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48 mb-2" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent className="flex gap-6">
            <Skeleton className="h-24 w-24 rounded-full" />
            <div className="flex-1 space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert variant="destructive">
          <AlertDescription>Unable to load your profile right now. Please try again.</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-amber-900 mb-2">My Profile</h1>
        <p className="text-foreground/70">Manage your account, subscriptions, and activity</p>
      </div>

      {successMessage && (
        <Alert className="mb-6 bg-green-50 border-green-200">
          <AlertDescription className="text-green-700">{successMessage}</AlertDescription>
        </Alert>
      )}
      {errorMessage && (
        <Alert variant="destructive" className="mb-6">
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="relative grid w-full grid-cols-2 md:grid-cols-5 gap-2 rounded-full border border-amber-100 bg-white/90 p-2 text-muted-foreground shadow-sm ring-1 ring-amber-50/70">
          <TabsTrigger
            value="overview"
            className="rounded-full text-sm font-medium tracking-wide transition-all duration-200 data-[state=active]:bg-gradient-to-br data-[state=active]:from-amber-500/90 data-[state=active]:to-amber-400/80 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-amber-200/70 data-[state=active]:ring-1 data-[state=active]:ring-amber-100 data-[state=inactive]:hover:bg-amber-50/80 data-[state=inactive]:text-foreground/70"
          >
            Overview
          </TabsTrigger>
          <TabsTrigger
            value="subscription"
            className="rounded-full text-sm font-medium tracking-wide transition-all duration-200 data-[state=active]:bg-gradient-to-br data-[state=active]:from-amber-500/90 data-[state=active]:to-amber-400/80 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-amber-200/70 data-[state=active]:ring-1 data-[state=active]:ring-amber-100 data-[state=inactive]:hover:bg-amber-50/80 data-[state=inactive]:text-foreground/70"
          >
            Subscription
          </TabsTrigger>
          <TabsTrigger
            value="events"
            className="rounded-full text-sm font-medium tracking-wide transition-all duration-200 data-[state=active]:bg-gradient-to-br data-[state=active]:from-amber-500/90 data-[state=active]:to-amber-400/80 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-amber-200/70 data-[state=active]:ring-1 data-[state=active]:ring-amber-100 data-[state=inactive]:hover:bg-amber-50/80 data-[state=inactive]:text-foreground/70"
          >
            Events
          </TabsTrigger>
          <TabsTrigger
            value="posts"
            className="rounded-full text-sm font-medium tracking-wide transition-all duration-200 data-[state=active]:bg-gradient-to-br data-[state=active]:from-amber-500/90 data-[state=active]:to-amber-400/80 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-amber-200/70 data-[state=active]:ring-1 data-[state=active]:ring-amber-100 data-[state=inactive]:hover:bg-amber-50/80 data-[state=inactive]:text-foreground/70"
          >
            My Posts
          </TabsTrigger>
          <TabsTrigger
            value="settings"
            className="rounded-full text-sm font-medium tracking-wide transition-all duration-200 data-[state=active]:bg-gradient-to-br data-[state=active]:from-amber-500/90 data-[state=active]:to-amber-400/80 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-amber-200/70 data-[state=active]:ring-1 data-[state=active]:ring-amber-100 data-[state=inactive]:hover:bg-amber-50/80 data-[state=inactive]:text-foreground/70"
          >
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Profile Information</CardTitle>
                  <CardDescription>Your personal details</CardDescription>
                </div>
                {!isEditing && (
                  <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Profile
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex flex-col items-center">
                  <Avatar className="h-24 w-24 mb-4">
                    <AvatarImage src={userProfile.avatar || undefined} />
                    <AvatarFallback className="bg-amber-50 text-amber-800 text-2xl">
                      {(userProfile.firstName?.[0] || userProfile.email?.[0] || 'U').toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <Badge variant={userProfile.role.name === 'ADMIN' ? 'default' : 'secondary'}>
                    {userProfile.role.displayName || userProfile.role.name}
                  </Badge>
                </div>
                <div className="flex-1 space-y-4">
                  {isEditing ? (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="firstName">First Name</Label>
                          <Input
                            id="firstName"
                            value={editForm.firstName}
                            onChange={(event) => setEditForm({ ...editForm, firstName: event.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="lastName">Last Name</Label>
                          <Input
                            id="lastName"
                            value={editForm.lastName}
                            onChange={(event) => setEditForm({ ...editForm, lastName: event.target.value })}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" value={editForm.email} disabled />
                        <p className="text-xs text-foreground/60">Email cannot be changed</p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={editForm.phone}
                          onChange={(event) => setEditForm({ ...editForm, phone: event.target.value })}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={handleSaveProfile} disabled={isSaving}>
                          {isSaving ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Save className="mr-2 h-4 w-4" />
                              Save Changes
                            </>
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setIsEditing(false);
                            setEditForm({
                              firstName: userProfile.firstName || '',
                              lastName: userProfile.lastName || '',
                              email: userProfile.email || '',
                              phone: userProfile.phone || '',
                            });
                            setErrorMessage('');
                          }}
                          disabled={isSaving}
                        >
                          <X className="mr-2 h-4 w-4" />
                          Cancel
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <User className="h-5 w-5 text-foreground/60" />
                        <div>
                          <p className="text-sm text-foreground/60">Full Name</p>
                          <p className="font-medium">
                            {userProfile.firstName} {userProfile.lastName}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail className="h-5 w-5 text-foreground/60" />
                        <div>
                          <p className="text-sm text-foreground/60">Email</p>
                          <p className="font-medium">{userProfile.email}</p>
                          {userProfile.emailVerified && <Badge variant="outline">Verified</Badge>}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone className="h-5 w-5 text-foreground/60" />
                        <div>
                          <p className="text-sm text-foreground/60">Phone</p>
                          <p className="font-medium">{userProfile.phone || 'Not provided'}</p>
                          {userProfile.phoneVerified && <Badge variant="outline">Verified</Badge>}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Clock className="h-5 w-5 text-foreground/60" />
                        <div>
                          <p className="text-sm text-foreground/60">Member Since</p>
                          <p className="font-medium">
                            {new Date(userProfile.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {subscription && (
            <Card>
              <CardHeader>
                <CardTitle>Current Subscription</CardTitle>
                <CardDescription>Your active plan</CardDescription>
              </CardHeader>
              <CardContent className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-amber-900">{subscription.tier}</p>
                  <p className="text-sm text-foreground/60">Status: {subscription.status}</p>
                </div>
                <Button asChild>
                  <Link href="/subscription">Manage Subscription</Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="subscription" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Subscription Details</CardTitle>
              <CardDescription>Manage your plan and billing</CardDescription>
            </CardHeader>
            <CardContent>
              {subscription ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-semibold text-lg">{subscription.tier}</p>
                      <p className="text-sm text-foreground/60">Status: {subscription.status}</p>
                    </div>
                    <Badge variant={subscription.status === 'ACTIVE' ? 'default' : 'secondary'}>
                      {subscription.status}
                    </Badge>
                  </div>
                  <Button asChild className="w-full">
                    <Link href="/subscription">Change Plan</Link>
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-foreground/60 mb-4">No active subscription</p>
                  <Button asChild>
                    <Link href="/subscription">Subscribe Now</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {payments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Payment History</CardTitle>
                <CardDescription>Your recent payments</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {payments.map((payment) => (
                  <div key={payment.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">ETB {payment.amount}</p>
                      <p className="text-xs text-foreground/60">
                        {payment.provider} &bull; {new Date(payment.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant={payment.status === 'COMPLETED' ? 'default' : 'secondary'}>
                      {payment.status}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="events" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Events</CardTitle>
              <CardDescription>Events curated for you</CardDescription>
            </CardHeader>
            <CardContent>
              {events.length > 0 ? (
                <div className="space-y-4">
                  {events.map((event) => (
                    <div key={event.id} className="p-4 border rounded-lg">
                      <h3 className="font-semibold text-lg">{event.title}</h3>
                      <p className="text-sm text-foreground/70 mb-1">{event.description}</p>
                      <p className="text-xs text-foreground/60">
                        {new Date(event.startDate).toLocaleDateString()} &bull; {event.location || 'TBA'}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 mx-auto mb-4 text-foreground/40" />
                  <p className="text-foreground/60">No upcoming events yet.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="posts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>My Posts</CardTitle>
              <CardDescription>Your contributions to the community</CardDescription>
            </CardHeader>
            <CardContent>
              {posts.length > 0 ? (
                <div className="space-y-4">
                  {posts.map((post) => (
                    <div key={post.id} className="p-4 border rounded-lg">
                      <h3 className="font-semibold text-lg">{post.title}</h3>
                      <p className="text-sm text-foreground/70 mb-2 line-clamp-2">{post.content}</p>
                      <div className="flex items-center gap-4 text-xs text-foreground/60">
                        <span>{post.viewCount} views</span>
                        <span>{post.likeCount} likes</span>
                        <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-foreground/40" />
                  <p className="text-foreground/60 mb-4">You haven&apos;t posted anything yet.</p>
                  <Button asChild>
                    <Link href="/community">Create a Post</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Account Settings</CardTitle>
              <CardDescription>Manage verification and security</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Email Verification</Label>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {userProfile.emailVerified ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600" />
                    )}
                    <div>
                      <p className="font-medium">{userProfile.email}</p>
                      <p className="text-sm text-foreground/60">
                        {userProfile.emailVerified ? 'Email is verified' : 'Email not verified'}
                      </p>
                    </div>
                  </div>
                  {!userProfile.emailVerified && <Button variant="outline" size="sm">Verify Email</Button>}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Phone Verification</Label>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {userProfile.phoneVerified ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600" />
                    )}
                    <div>
                      <p className="font-medium">{userProfile.phone || 'Not provided'}</p>
                      <p className="text-sm text-foreground/60">
                        {userProfile.phoneVerified ? 'Phone is verified' : 'Phone not verified'}
                      </p>
                    </div>
                  </div>
                  {!userProfile.phoneVerified && userProfile.phone && (
                    <Button variant="outline" size="sm">Verify Phone</Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>Keep your account secure</CardDescription>
            </CardHeader>
            <CardContent>
              {!isChangingPassword ? (
                <Button variant="outline" onClick={() => setIsChangingPassword(true)}>
                  <Lock className="mr-2 h-4 w-4" /> Change Password
                </Button>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword">Current Password</Label>
                    <div className="relative">
                      <Input
                        id="currentPassword"
                        type={showPassword ? 'text' : 'password'}
                        value={passwordForm.currentPassword}
                        onChange={(event) => setPasswordForm({ ...passwordForm, currentPassword: event.target.value })}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => setShowPassword((prev) => !prev)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">New Password</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      value={passwordForm.newPassword}
                      onChange={(event) => setPasswordForm({ ...passwordForm, newPassword: event.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(event) =>
                        setPasswordForm({ ...passwordForm, confirmPassword: event.target.value })
                      }
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleChangePassword} disabled={isSaving} className="flex-1">
                      {isSaving ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Changing...
                        </>
                      ) : (
                        <>
                          <Save className="mr-2 h-4 w-4" /> Change Password
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsChangingPassword(false);
                        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                      }}
                      disabled={isSaving}
                    >
                      <X className="mr-2 h-4 w-4" /> Cancel
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
