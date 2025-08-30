import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const GREEN = '#43ff00';

export default function AdminOrders() {
	const router = useRouter();
	const orders = [
		{ id: '001', name: 'Ace Justin D. Ceniza' },
		{ id: '002', name: 'Andrei Gerard Escanan' },
		{ id: '003', name: 'U Verru Ranullo' },
	];

	return (
		<View style={styles.container}>
			<View style={styles.sidebar}>
				<Text style={styles.sidebarTitle}>ADMIN</Text>
				<TouchableOpacity style={styles.navItem} onPress={() => router.push('/admin/admindashboard')}>
					<Text style={styles.navText}>Dashboard</Text>
				</TouchableOpacity>
				<TouchableOpacity style={StyleSheet.compose(styles.navItem, styles.activeItem)} onPress={() => router.push('/admin/adminorders')}>
					<Text style={StyleSheet.compose(styles.navText, styles.activeText)}>Orders</Text>
				</TouchableOpacity>
				<TouchableOpacity style={styles.navItem} onPress={() => router.push('/admin/students')}><Text style={styles.navText}>Students</Text></TouchableOpacity>
				<TouchableOpacity style={styles.navItem}><Text style={styles.navText}>Canteen</Text></TouchableOpacity>
				<TouchableOpacity style={styles.navItem}><Text style={styles.navText}>Data</Text></TouchableOpacity>
			</View>

			<ScrollView style={styles.main} contentContainerStyle={styles.mainContent}>
				<Text style={styles.header}>ORDERS</Text>
				{orders.map((o, index) => (
					<TouchableOpacity key={o.id} style={styles.orderRow} onPress={() => router.push({ pathname: '/admin/orderdetails', params: { id: o.id } })}>
						<Text style={styles.orderText}>{`${index + 1}.  ${o.name}`}</Text>
						<Text style={styles.orderId}>{`ORDER ID: ${o.id}`}</Text>
						<View style={styles.actions}>
							<TouchableOpacity style={styles.confirmBtn}><Text style={styles.actionText}>CONFIRM</Text></TouchableOpacity>
							<TouchableOpacity style={styles.refundBtn}><Text style={styles.actionText}>REFUND</Text></TouchableOpacity>
						</View>
					</TouchableOpacity>
				))}
			</ScrollView>
		</View>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, flexDirection: 'row', backgroundColor: '#f3f7f9' },
	sidebar: { width: 170, backgroundColor: GREEN, paddingTop: 16, paddingHorizontal: 12 },
	sidebarTitle: { color: '#0a0a0a', fontWeight: 'bold', marginBottom: 12 },
	navItem: { paddingVertical: 12, paddingHorizontal: 12, borderRadius: 18, marginVertical: 6 },
	activeItem: { backgroundColor: '#ffffffcc' },
	navText: { color: '#0a0a0a', fontWeight: '600' },
	activeText: { color: '#c6d800', fontWeight: '800' },
	main: { flex: 1 },
	mainContent: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 24 },
	header: { fontWeight: '800', color: '#e5e500', marginBottom: 8 },
	orderRow: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 12,
		padding: 12,
		borderRadius: 8,
		borderWidth: 1,
		borderColor: '#bff4a8',
		backgroundColor: '#fff',
		marginBottom: 10,
	},
	orderText: { flex: 1, fontWeight: '700' },
	orderId: { fontWeight: '800' },
	actions: { flexDirection: 'row', gap: 8 },
	confirmBtn: { backgroundColor: GREEN, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8 },
	refundBtn: { backgroundColor: '#ff2552', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8 },
	actionText: { color: '#fff', fontWeight: '800', fontSize: 12 },
});


