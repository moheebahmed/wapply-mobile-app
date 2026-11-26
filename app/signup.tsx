// import { Colors, Radius, Shadow } from '@/constants/theme';
// import { registerUser } from '@/services/auth';
// import { Ionicons } from '@expo/vector-icons';
// import { router } from 'expo-router';
// import React, { useState } from 'react';
// import {
//   ActivityIndicator,
//   Alert,
//   Image,
//   KeyboardAvoidingView,
//   Platform,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   View
// } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';

// type Plan    = 'Free' | 'Starter' | 'Growth';
// type Billing = 'Monthly' | 'Yearly';

// const PLANS: {
//   name: Plan;
//   monthlyPrice: string;
//   yearlyPrice: string;
//   features: string[];
//   popular?: boolean;
// }[] = [
//   {
//     name: 'Free',
//     monthlyPrice: '0.00',
//     yearlyPrice: '0.00',
//     features: ['1 chatbot', '50 leads/month', 'Basic analytics'],
//   },
//   {
//     name: 'Starter',
//     monthlyPrice: '29.00',
//     yearlyPrice: '23.00',
//     features: ['5 chatbots', '500 leads/month', 'Advanced analytics'],
//     popular: true,
//   },
//   {
//     name: 'Growth',
//     monthlyPrice: '79.00',
//     yearlyPrice: '63.00',
//     features: ['Unlimited chatbots', 'Unlimited leads', 'Priority support'],
//   },
// ];

// export default function SignupScreen() {
//   const [plan, setPlan]               = useState<Plan>('Free');
//   const [billing, setBilling]         = useState<Billing>('Monthly');
//   const [name, setName]               = useState('');
//   const [company, setCompany]         = useState('');
//   const [email, setEmail]             = useState('');
//   const [password, setPassword]       = useState('');
//   const [confirmPass, setConfirmPass] = useState('');
//   const [showPass, setShowPass]       = useState(false);
//   const [focused, setFocused]         = useState<string | null>(null);
//   const [isLoading, setIsLoading]     = useState(false);

//   const handleContinue = async () => {
//     if (!name.trim() || !email.trim() || !password || !confirmPass) {
//       Alert.alert('Missing details', 'Please complete all required fields.');
//       return;
//     }
//     if (password !== confirmPass) {
//       Alert.alert('Passwords do not match', 'Please check your confirmation.');
//       return;
//     }

//     setIsLoading(true);
//     const companyValue = company.trim();
//     const result = await registerUser(name.trim(), email.trim(), password, companyValue ? companyValue : undefined);

//     if (result.success) {
//       router.push({
//         pathname: '/otp',
//         params: {
//           email: result.data.email_masked || email,
//           challenge_id: result.data.challenge_id,
//           purpose: result.data.purpose || 'register',
//         },
//       });
//     } else {
//       Alert.alert('Registration failed', result.error.message);
//     }

//     setIsLoading(false);
//   };

//   return (
//     <View style={styles.bg}>
//       <SafeAreaView style={styles.safe}>
//         <KeyboardAvoidingView
//           behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
//           style={styles.flex}
//         >
//           <ScrollView
//             contentContainerStyle={styles.scrollContent}
//             keyboardShouldPersistTaps="handled"
//             showsVerticalScrollIndicator={false}
//           >
//             <Image
//               source={require('../assets/images/waaply-logo.png')}
//               style={styles.logo}
//               resizeMode="contain"
//             />
//             <View style={styles.card}>
//               ...
//             </View>
//           </ScrollView>
//         </KeyboardAvoidingView>
//       </SafeAreaView>
//     </View>
//   );
// }

export default function SignupScreen() {
  return null;
}
