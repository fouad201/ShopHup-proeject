from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import CustomUser

class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True, 
        required=True, 
        validators=[validate_password],
        style={'input_type': 'password'}
    )
    password2 = serializers.CharField(
        write_only=True, 
        required=True,
        style={'input_type': 'password'}
    )

    class Meta:
        model = CustomUser
        fields = ('first_name', 'last_name', 'email', 'mobile_phone', 'profile_picture', 'password', 'password2', 'is_seller', 'is_active', 'email_verified')
        extra_kwargs = {
            'first_name': {'required': True},
            'last_name': {'required': True},
            'email': {'required': True},
            'mobile_phone': {'required': False},
            'profile_picture': {'required': False},
            'is_seller': {'required': False},
        }

    def validate_email(self, value):
        if CustomUser.objects.filter(email=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Password fields didn't match."})
        return attrs

    def create(self, validated_data):
        # Pop password fields
        validated_data.pop('password2')
        password = validated_data.pop('password')
        
        # Pop system-controlled fields (don't allow from user input)
        validated_data.pop('is_active', None)
        validated_data.pop('email_verified', None)
        
        # Handle boolean conversion from FormData (strings 'true'/'false' to actual booleans)
        if 'is_seller' in validated_data:
            is_seller = validated_data.pop('is_seller')
            if isinstance(is_seller, str):
                is_seller = is_seller.lower() in ('true', '1', 'yes')
        else:
            is_seller = False
        
        # Extract optional fields
        profile_picture = validated_data.pop('profile_picture', None)
        mobile_phone = validated_data.pop('mobile_phone', '') or ''
        
        # Create user with email verification required
        user = CustomUser.objects.create_user(
            **validated_data,
            mobile_phone=mobile_phone,
            is_seller=is_seller,
            is_active=False,  # Requires email verification
            email_verified=False  # Requires email verification
        )
        
        if profile_picture:
            user.profile_picture = profile_picture
        
        user.set_password(password)
        user.save()
        
        return user

class UserLoginSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)
    password = serializers.CharField(
        required=True, 
        write_only=True,
        style={'input_type': 'password'}
    )

class UserProfileSerializer(serializers.ModelSerializer):
    profile_picture_url = serializers.SerializerMethodField()
    
    class Meta:
        model = CustomUser
        fields = ('id', 'first_name', 'last_name', 'email', 'mobile_phone', 'profile_picture', 'profile_picture_url', 
                  'address', 'city', 'country', 'birthdate', 'is_seller', 'date_joined')
        read_only_fields = ('id', 'email', 'is_seller', 'date_joined', 'profile_picture_url')

    def get_profile_picture_url(self, obj):
        if obj.profile_picture:
            request = self.context.get('request')
            if request is not None:
                return request.build_absolute_uri(obj.profile_picture.url)
            return obj.profile_picture.url
        return None


