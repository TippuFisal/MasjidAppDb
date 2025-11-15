# Masjid Mohalla Member Registration Backend API

A comprehensive Node.js + Express + MongoDB backend API for managing Masjid community member registrations.

## 🚀 Features

- **Complete CRUD Operations** for member management
- **File Upload Support** for member photos
- **Advanced Search & Filtering** capabilities
- **Pagination** for large datasets
- **Input Validation & Sanitization**
- **Error Handling** middleware
- **Rate Limiting** for API protection
- **Dashboard Statistics** endpoint
- **RESTful API Design**
- **Production-ready** with security middleware

## 📋 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **File Upload**: Multer
- **Validation**: Express Validator
- **Security**: Helmet, CORS, Rate Limiting
- **Environment**: dotenv

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd MasjidAppDb
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start MongoDB**
   ```bash
   # Using MongoDB service
   brew services start mongodb/brew/mongodb-community
   
   # Or using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

5. **Start the server**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

6. **Access API Documentation**
   ```
   🚀 Server: http://localhost:5000
   📚 API Docs: http://localhost:5000/api-docs
   🏥 Health Check: http://localhost:5000/api/health
   ```

## 🔧 Environment Variables

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/masjid_members
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=2097152
NODE_ENV=development
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100
```

## 📚 API Documentation

### 🚀 **Interactive Swagger Documentation**
- **Swagger UI**: http://localhost:5000/api-docs
- **Complete API testing interface** with try-it-out functionality
- **Comprehensive schema documentation** for all endpoints
- **File upload testing** for member photo uploads
- **Real-time API testing** with live responses

### API Endpoints

#### Health Check
- `GET /api/health` - Server health status

#### Members Management

#### Create Member
- **POST** `/api/members`
- **Content-Type**: `multipart/form-data`
- **Body**: Member data + photo file
- **Response**: Created member with generated ID

#### Get All Members
- **GET** `/api/members`
- **Query Parameters**:
  - `page` (number): Page number (default: 1)
  - `limit` (number): Items per page (default: 10, max: 100)
  - `search` (string): Search in name, phone, email, address
  - `caste` (enum): Filter by caste (Dakni, Labbai, Others)
  - `occupationType` (enum): Filter by occupation (Working, Business, Unemployed, Retired)
  - `headOfFamily` (enum): Filter by head of family (Husband, Wife)

#### Get Single Member
- **GET** `/api/members/:id`
- **Response**: Complete member details

#### Update Member
- **PUT** `/api/members/:id`
- **Content-Type**: `multipart/form-data`
- **Body**: Updated member data + optional new photo

#### Delete Member
- **DELETE** `/api/members/:id`
- **Note**: Soft delete (marks as inactive)

#### Get Statistics
- **GET** `/api/members/stats`
- **Response**: Dashboard statistics including:
  - Total members count
  - Gender distribution
  - Caste breakdown
  - Occupation statistics
  - Age demographics

#### Get Member Count
- **GET** `/api/members/count`
- **Query Parameters**: Same filters as get all members
- **Response**: Count of members matching filters

## 📊 Data Schema

### Member Schema Structure

```javascript
{
  // Head of Family
  headOfFamily: "Husband" | "Wife",
  
  // Applicant Details
  photo: String,
  fullName: String, // required
  phoneNumber: String, // required, unique, 10-digit Indian mobile
  alternateNumber: String,
  emailId: String,
  dateOfBirth: Date, // required
  caste: "Dakni" | "Labbai" | "Others", // required
  aadharNumber: String, // 12-digit, unique
  qualification: String,
  
  // Occupation
  occupationType: "Working" | "Business" | "Unemployed" | "Retired",
  occupationDetails: String,
  companyName: String,
  monthlyIncome: String,
  
  // Residential
  houseType: "OwnHouse" | "RentHouse",
  address: String, // required
  
  // Family Details
  father: {
    name: String,
    status: "Alive" | "Late",
    deathYear: Number
  },
  mother: {
    name: String,
    status: "Alive" | "Late",
    deathYear: Number
  },
  
  // Spouse Details
  wives: [SpouseSchema], // for male applicants
  husband: SpouseSchema, // for female applicants
  
  // Children Details
  children: [ChildSchema],
  
  // Additional
  remarks: String,
  
  // System Fields
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔒 Validation Rules

### Phone Number
- Must be 10 digits
- Must start with 6, 7, 8, or 9 (Indian mobile format)

### Aadhar Number
- Must be 12 digits
- Must start with 2-9 (as per UIDAI guidelines)

### Email
- Valid email format
- Automatically converted to lowercase

### File Upload
- Supported formats: JPEG, JPG, PNG
- Maximum size: 2MB
- Unique filename generation

## 🛡️ Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: API request throttling
- **Input Sanitization**: NoSQL injection prevention
- **File Upload Validation**: Type and size restrictions
- **Data Validation**: Comprehensive input validation

## 📝 Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* response data */ },
  "meta": { /* pagination info if applicable */ }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "errors": { 
    "fieldName": "Field-specific error message"
  }
}
```

## 🚀 Deployment

### Using PM2 (Recommended)
```bash
npm install -g pm2
pm2 start server.js --name "masjid-api"
pm2 startup
pm2 save
```

### Using Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 📊 Monitoring & Logging

- **Development**: Detailed console logging with Morgan
- **Production**: Structured logging for monitoring tools
- **Error Tracking**: Comprehensive error handling and logging

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

## 📁 Project Structure

```
backend/
├── controllers/
│   └── memberController.js
├── middleware/
│   ├── errorHandler.js
│   ├── upload.js
│   └── validation.js
├── models/
│   └── Member.js
├── routes/
│   └── members.js
├── uploads/
│   └── photos/
├── .env
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@masjidapp.com or create an issue in the repository.

## 🙏 Acknowledgments

- Express.js community for the excellent framework
- Mongoose team for the powerful ODM
- MongoDB for the flexible database solution
