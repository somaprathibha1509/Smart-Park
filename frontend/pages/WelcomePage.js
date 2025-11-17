export default {
    name: "WelcomePage",
    template: `
        <div class="container text-center mt-5 p-5 bg-light rounded shadow">
            <h1 class="display-4">Welcome to Smart Park™</h1>
            <p class="lead">Your smart parking assistant</p>
            <hr class="my-4">
            <p>
                Smart Park is an intelligent parking management system designed to simplify how you find, reserve, and manage parking. Whether you're a daily commuter, city dweller, or lot owner - we make parking hassle-free.
            </p>
            <ul class="list-unstyled">
                <li>🚗 Real-time spot availability tracking</li>
                <li>📊 Usage & revenue analytics for lot owners</li>
                <li>🔒 Secure, JWT-based authentication</li>
                <li>📅 Book in advance or on-the-go</li>
            </ul>
            <router-link to="/login" class="btn btn-success btn-lg mt-3">Login</router-link>
        </div>
    `,
}