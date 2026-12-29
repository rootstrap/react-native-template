<<<<<<< HEAD
import { Stack } from 'expo-router';

export default function AddPost() {
  return (
    <Stack.Screen
      options={{
        title: 'Add Post',
        headerBackTitle: 'Feed',
      }}
    />
  );
}
=======
export { AddPostScreen as default } from '@/features/feed/add-post-screen';
>>>>>>> 004452d
