const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload;
    console.log(
      `[REMINDER] start at ${new Date().toISOString()} for ${appointmentNo} (Dr. ${doctorName}, ${date}, ${timeSlot})`
    );

    setTimeout(() => {
      try {
        console.log(
          `[REMINDER] done at ${new Date().toISOString()} - SMS reminder sent for ${appointmentNo}`
        );
      } catch (innerErr) {
        console.error('[REMINDER] error during delayed send:', innerErr.message);
      }
    }, 2000);
  } catch (err) {
    console.error('[REMINDER] error handling appointment-booked:', err.message);
  }
});
