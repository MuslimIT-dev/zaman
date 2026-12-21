import { createClient } from '@connectrpc/connect';
import { createConnectTransport } from '@connectrpc/connect-web';
import { AuthService } from '@/gen/auth/v1/auth_pb';
import { UserService } from '@/gen/user/v1/user_pb';
import { BookingService } from '@/gen/booking/v1/booking_pb';
import { CatalogService, AdminCatalogService } from '@/gen/catalog/v1/catalog_pb';
import { MasterService } from '@/gen/master/v1/master_pb';
import { ServiceService } from '@/gen/service/v1/service_pb';
import { ScheduleService } from '@/gen/schedule/v1/schedule_pb';
import { NotificationService } from '@/gen/notification/v1/notification_pb';
import { PaymentService } from '@/gen/payment/v1/payment_pb';
import { LocationService } from '@/gen/location/v1/location_pb';
import { ReviewService } from '@/gen/review/v1/review_pb';

const transport = createConnectTransport({
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080',
});

export const authClient = createClient(AuthService, transport);
export const userClient = createClient(UserService, transport);
export const bookingClient = createClient(BookingService, transport);
export const catalogClient = createClient(CatalogService, transport);
export const adminCatalogClient = createClient(AdminCatalogService, transport);
export const masterClient = createClient(MasterService, transport);
export const serviceClient = createClient(ServiceService, transport);
export const scheduleClient = createClient(ScheduleService, transport);
export const notificationClient = createClient(NotificationService, transport);
export const paymentClient = createClient(PaymentService, transport);
export const locationClient = createClient(LocationService, transport);
export const reviewClient = createClient(ReviewService, transport);