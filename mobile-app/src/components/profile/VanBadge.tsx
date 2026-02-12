import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/src/theme';
import { Card } from '../common/Card';

interface VanBadgeProps {
  vanType: string;
  vanName?: string;
  compact?: boolean;
}

const VanBadge: React.FC<VanBadgeProps> = ({
  vanType,
  vanName,
  compact = false,
}) => {
  const getVanIcon = (type: string) => {
    const icons: Record<string, string> = {
      sprinter: 'car-sport',
      transit: 'car',
      promaster: 'car',
      class_b_rv: 'caravan',
      school_bus: 'bus',
      cargo_van: 'car',
      mini_van: 'car',
      truck_camper: 'car-pickup',
      other: 'help-circle',
    };
    return icons[type] || 'car';
  };

  const getVanLabel = (type: string) => {
    const labels: Record<string, string> = {
      sprinter: 'Mercedes Sprinter',
      transit: 'Ford Transit',
      promaster: 'Ram ProMaster',
      class_b_rv: 'Class B RV',
      school_bus: 'School Bus',
      cargo_van: 'Cargo Van',
      mini_van: 'Mini Van',
      truck_camper: 'Truck Camper',
      other: 'Other',
    };
    return labels[type] || type;
  };

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <Ionicons name={getVanIcon(vanType) as any} size={16} color={colors.primary} />
        <Text style={styles.compactText}>
          {vanName || getVanLabel(vanType)}
        </Text>
      </View>
    );
  }

  return (
    <Card variant="filled" padding="md" style={styles.container}>
      <View style={styles.iconContainer}>
        <Ionicons name={getVanIcon(vanType) as any} size={24} color={colors.white} />
      </View>
      <View style={styles.info}>
        <Text style={styles.label}>Van Type</Text>
        <Text style={styles.type}>{getVanLabel(vanType)}</Text>
        {vanName && (
          <>
            <Text style={styles.label}>Van Name</Text>
            <Text style={styles.name}>"{vanName}"</Text>
          </>
        )}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.sm,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.xs,
  },
  compactText: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    marginLeft: spacing.xs,
    fontWeight: '600',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  info: {
    flex: 1,
  },
  label: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  type: {
    fontSize: typography.sizes.md,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  name: {
    fontSize: typography.sizes.md,
    color: colors.primary,
    fontStyle: 'italic',
  },
});

export { VanBadge };
export default VanBadge;