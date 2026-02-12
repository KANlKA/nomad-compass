import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { colors, spacing } from '@/src/theme';

interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  thickness?: number;
  color?: string;
  margin?: keyof typeof spacing | number;
  style?: ViewStyle;
}

export const Divider: React.FC<DividerProps> = ({
  orientation = 'horizontal',
  thickness = 1,
  color = colors.border,
  margin = 'md',
  style,
}) => {
  const getMargin = () => {
    if (typeof margin === 'number') return margin;
    return spacing[margin];
  };

  const dividerStyle: StyleProp<ViewStyle> = [
    orientation === 'horizontal'
      ? {
          height: thickness,
          width: '100%' as const,
          marginVertical: getMargin(),
        }
      : {
          width: thickness,
          height: '100%' as const,
          marginHorizontal: getMargin(),
        },
    { backgroundColor: color },
    style,
  ];

  return <View style={dividerStyle} />;
};