import React from 'react';

import { FocusAwareStatusBar, SafeAreaView, ScrollView } from '@/components/ui';
import { Buttons } from '@/features/style-guide/components/buttons';
import { Colors } from '@/features/style-guide/components/colors';
import { Inputs } from '@/features/style-guide/components/inputs';
import { Typography } from '@/features/style-guide/components/typography';

export default function Style() {
  return (
    <>
      <FocusAwareStatusBar />
      <ScrollView className="px-4">
        <SafeAreaView className="flex-1">
          <Typography />
          <Colors />
          <Buttons />
          <Inputs />
        </SafeAreaView>
      </ScrollView>
    </>
  );
}
