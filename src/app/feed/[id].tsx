<<<<<<< HEAD
import { Stack, useLocalSearchParams } from 'expo-router';

import { FocusAwareStatusBar, ScrollView, Text } from '@/components/ui';

export default function Post() {
  const { id, ...params } = useLocalSearchParams<Record<string, string | Array<string>>>();

  return (
    <ScrollView
      className="flex-1"
      contentContainerClassName="p-3"
      contentInsetAdjustmentBehavior="automatic"
    >
      <Stack.Screen options={{ title: 'Post', headerBackTitle: 'Feed' }} />
      <FocusAwareStatusBar />
      <Text testID="post-id">{`id: ${String(id)}`}</Text>
      <Text testID="post-params">{`params: ${JSON.stringify(params)}`}</Text>
    </ScrollView>
  );
}
=======
export { PostDetailScreen as default } from '@/features/feed/post-detail-screen';
>>>>>>> 004452d
