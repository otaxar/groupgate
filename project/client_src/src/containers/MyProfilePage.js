import React, { Component } from 'react';
import { Card, Grid, Button, Label, Image, Icon, Form, Segment, Message , Progress } from 'semantic-ui-react';
import user_img from '../assets/user.png';
import CourseList from '../components/CourseList';
import RefList from '../components/RefList';
import ModalUserDetails from '../components/modals/ModalUserDetails';
import axiosInstance from '../lib/axiosInstance';
import Validator from 'validator';
import InlineError from '../components/messages/InlineError';

class MyProfilePage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      basicInfo: this.props.basicInfo,
      udId: this.props.udId,
      ratings: this.props.ratings,
      ratingsLoaded: this.props.ratingsLoaded,
      editing: false,
      errors: {},
      errMsgHidden: true,
      errMsg: '',
    };
    this.enableEditing = this.enableEditing.bind(this);
    this.disableEditing = this.disableEditing.bind(this);
    this.handleAvatarChange = this.handleAvatarChange.bind(this);
    this.removeAvatar = this.removeAvatar.bind(this);
    this.onChange = this.onChange.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
    this.validate = this.validate.bind(this);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.basicInfo !== this.props.basicInfo) {
      this.setState({ basicInfo: this.props.basicInfo });
    }
    if (prevProps.udId !== this.props.udId) {
      this.setState({ udId: this.props.udId });
    }
    if (prevProps.ratings !== this.props.ratings) {
      this.setState({ ratings: this.props.ratings });
    }
    if (prevProps.ratingsLoaded !== this.props.ratingsLoaded) {
      this.setState({ ratingsLoaded: this.props.ratingsLoaded });
    }
  }

  handleAvatarChange(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 200;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);

        const udId = this.props.udId || (this.props.basicInfo && this.props.basicInfo.id);
        if (!udId) return;
        axiosInstance.patch('/userdetails/' + udId, { avatar: dataUrl })
          .then((res) => {
            const updated = Object.assign({}, this.props.basicInfo, res.data, { avatar: dataUrl });
            this.setState({ basicInfo: updated });
            if (this.props.onUpdateBasicInfo) this.props.onUpdateBasicInfo(updated);
          })
          .catch((err) => console.log('Cannot upload avatar:', err.response));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  removeAvatar() {
    const udId = this.props.udId || (this.props.basicInfo && this.props.basicInfo.id);
    if (!udId) return;
    axiosInstance.patch('/userdetails/' + udId, { avatar: '' })
      .then((res) => {
        const updated = Object.assign({}, this.props.basicInfo, res.data, { avatar: '' });
        this.setState({ basicInfo: updated });
        if (this.props.onUpdateBasicInfo) this.props.onUpdateBasicInfo(updated);
      })
      .catch((err) => console.log('Cannot remove avatar:', err.response));
  }

  enableEditing() {
    this.setState({ editing: true });
  }

  disableEditing() {
    this.setState({ editing: false });
  }

  onChange = (e) => {
    this.setState({
      basicInfo: { ...this.state.basicInfo, [e.target.name]: e.target.value }
    });
  };

  validate = () => {
    const errors = {};
    if (!Validator.isEmail(this.state.basicInfo.email)) errors.email = 'Invalid email';
    if (!this.state.basicInfo.username) errors.username = "Can't be blank";
    if (!this.state.basicInfo.aboutMe) errors.aboutMe = "Can't be blank";
    return errors;
  };

  onSubmit = () => {
    const errors = this.validate();
    this.setState({ errors });

    if (Object.keys(errors).length === 0) {
      const udId = this.state.udId;
      const payload = this.state.basicInfo;

      if (udId) {
        // Userdetail exists - update it
        axiosInstance.put('/userdetails/' + udId, payload)
          .then((response) => {
            this.setState({ basicInfo: response.data, editing: false });
            if (this.props.onUpdateBasicInfo) {
              this.props.onUpdateBasicInfo(response.data);
            }
          })
          .catch((error) => {
            if (error.response && error.response.data && error.response.data.error) {
              this.setState({ errMsgHidden: false, errMsg: error.response.data.error.message });
            } else {
              this.setState({ errMsgHidden: false, errMsg: 'Update failed. Please try again.' });
            }
            setTimeout(() => {
              this.setState({ errMsgHidden: true });
            }, 10000);
          });
      } else {
        // No udId - first try to find existing userdetail by userId
        const basicInfo = this.state.basicInfo;
        const userId = (basicInfo && basicInfo.userId) || (this.props.basicInfo && this.props.basicInfo.userId);
        if (userId) {
          axiosInstance.get('/userdetails?filter={"where":{"userId":"' + userId + '"}}')
            .then((response) => {
              if (response.data && response.data.length > 0) {
                // Found existing userdetail - update it
                const existingId = response.data[0].id;
                return axiosInstance.put('/userdetails/' + existingId, payload);
              } else {
                // No userdetail exists - create it
                return axiosInstance.post('/userdetails', {
                  userId: userId,
                  username: payload.username,
                  email: payload.email,
                  aboutMe: payload.aboutMe
                });
              }
            })
            .then((response) => {
              this.setState({ basicInfo: response.data, editing: false, udId: response.data.id });
              if (this.props.onUpdateBasicInfo) {
                this.props.onUpdateBasicInfo(response.data);
              }
            })
            .catch((error) => {
              if (error.response && error.response.data && error.response.data.error) {
                this.setState({ errMsgHidden: false, errMsg: error.response.data.error.message });
              } else {
                this.setState({ errMsgHidden: false, errMsg: 'Save failed. Please try again.' });
              }
              setTimeout(() => {
                this.setState({ errMsgHidden: true });
              }, 10000);
            });
        } else {
          this.setState({ errMsgHidden: false, errMsg: 'User ID not found. Please log in again.' });
          setTimeout(() => {
            this.setState({ errMsgHidden: true });
          }, 10000);
        }
      }
    }
  };

  render() {
    const { basicInfo, udId, ratings, ratingsLoaded } = this.props;
    const { editing, errors, errMsgHidden, errMsg } = this.state;

    if (!basicInfo) {
      return (
        <div>
          <Grid>
            <Grid.Row>
              <Grid.Column width={16}>
                <h2>Loading profile...</h2>
              </Grid.Column>
            </Grid.Row>
          </Grid>
        </div>
      );
    }

    return (
      <div>
        <Grid>
          <Grid.Row>
            <Grid.Column width={16}>
              <h2>My Profile</h2>
            </Grid.Column>
          </Grid.Row>
          <Grid.Row>
            <Grid.Column width={8}>
              <h3>Basic Info</h3>
                  {editing ? (
                    <Form onSubmit={this.onSubmit}>
                      <Grid>
                        <Grid.Row>
                          <Grid.Column width={16}>
                            <Form.Field error={!!errors.email}>
                              <Form.Input
                                type='email'
                                name='email'
                                placeholder='Email'
                                value={this.state.basicInfo.email}
                                onChange={this.onChange}
                              />
                              {errors.email && <InlineError text={errors.email} />}
                            </Form.Field>
                          </Grid.Column>
                        </Grid.Row>
                        <Grid.Row>
                          <Grid.Column width={16}>
                            <Form.Field error={!!errors.username}>
                              <Form.Input
                                name='username'
                                placeholder='Username'
                                value={this.state.basicInfo.username}
                                onChange={this.onChange}
                              />
                              {errors.username && <InlineError text={errors.username} />}
                            </Form.Field>
                          </Grid.Column>
                        </Grid.Row>
                        <Grid.Row>
                          <Grid.Column width={16}>
                            <Form.Field error={!!errors.aboutMe}>
                              <Form.TextArea
                                name='aboutMe'
                                placeholder='About me'
                                value={this.state.basicInfo.aboutMe}
                                onChange={this.onChange}
                              />
                              {errors.aboutMe && <InlineError text={errors.aboutMe} />}
                            </Form.Field>
                          </Grid.Column>
                        </Grid.Row>
                      </Grid>
                      <Button color='teal' type='submit'>Save</Button>
                      <Button basic onClick={this.disableEditing}>Cancel</Button>
                    </Form>
                  ) : (
                    <div>
                      <Card fluid>
                        <Card.Content>
                          <Button basic size='mini' floated='right' title='Edit profile' onClick={this.enableEditing}>
                            <Icon name='pencil' />
                          </Button>
                          <div style={{ float: 'left', marginRight: '14px', textAlign: 'center' }}>
                            <Image
                              src={basicInfo.avatar || user_img}
                              style={{ width: '72px', height: '72px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #d4d4d5' }}
                            />
                            <input
                              ref={(el) => { this.avatarInput = el; }}
                              type='file'
                              accept='image/*'
                              style={{ display: 'none' }}
                              onChange={this.handleAvatarChange}
                            />
                            <div style={{ marginTop: '6px' }}>
                              <Button size='mini' basic color='teal' compact onClick={() => this.avatarInput && this.avatarInput.click()}>
                                <Icon name='camera' /> Photo
                              </Button>
                              {basicInfo.avatar && (
                                <Button size='mini' basic color='red' compact icon='trash' title='Remove photo' onClick={this.removeAvatar} />
                              )}
                            </div>
                          </div>
                          <Card.Header>
                            <h1>{basicInfo.username}</h1>
                          </Card.Header>
                          <Card.Meta>Email: {basicInfo.email}</Card.Meta>
                        </Card.Content>
                        <Card.Content>
                          <span> <b>About Me:</b> {basicInfo.aboutMe} </span>
                        </Card.Content>
                        
                      </Card>
                    </div>
                  )}
            </Grid.Column>
            <Grid.Column width={8}>
              <h3>Ratings</h3>
              {(() => {
                const list = Array.isArray(ratings) ? ratings : [];
                const count = list.length;
                const avgOf = (key) => {
                  if (count === 0) return 0;
                  const sum = list.reduce((acc, r) => acc + (Number(r[key]) || 0), 0);
                  return Number((sum / count).toFixed(1));
                };
                const totalAvg = avgOf('avg');
                const skillsAvg = avgOf('skills');
                const commAvg = avgOf('comm');
                const timeAvg = avgOf('time');
                const activeAvg = avgOf('active');

                return (
                  <Card fluid>
                    <Card.Content>
                      <Card.Header>
                        Overall Rating: {totalAvg}% ({count} {count === 1 ? 'rating' : 'ratings'})
                      </Card.Header>
                      <Card.Meta>
                        {count === 0 ? 'No team ratings received yet' : 'Average score across completed group projects'}
                      </Card.Meta>
                    </Card.Content>
                    <Card.Content>
                      <div style={{ marginBottom: '10px' }}>
                        <strong>Skills: {skillsAvg}%</strong>
                        <Progress percent={skillsAvg} size='small' color='teal' style={{ marginTop: '4px', marginBottom: '8px' }} />
                      </div>
                      <div style={{ marginBottom: '10px' }}>
                        <strong>Communication: {commAvg}%</strong>
                        <Progress percent={commAvg} size='small' color='blue' style={{ marginTop: '4px', marginBottom: '8px' }} />
                      </div>
                      <div style={{ marginBottom: '10px' }}>
                        <strong>Time Management: {timeAvg}%</strong>
                        <Progress percent={timeAvg} size='small' color='green' style={{ marginTop: '4px', marginBottom: '8px' }} />
                      </div>
                      <div>
                        <strong>Activity: {activeAvg}%</strong>
                        <Progress percent={activeAvg} size='small' color='purple' style={{ marginTop: '4px', marginBottom: 0 }} />
                      </div>
                    </Card.Content>
                  </Card>
                );
              })()}
            </Grid.Column>
          </Grid.Row>
        </Grid>

        {/* My Courses (with group projects) */}
        <Grid>
          <Grid.Row>
            <Grid.Column width={16}>
              <h3>My Courses (with group projects)</h3>
              <CourseList udId={this.props.udId} edit={true} />
            </Grid.Column>
          </Grid.Row>
        </Grid>

        {/* Reference profiles */}
        <Grid>
          <Grid.Row>
            <Grid.Column width={16}>
              <h3>Reference profiles</h3>
              <RefList udId={this.props.udId} edit={true} />
            </Grid.Column>
          </Grid.Row>
        </Grid>

        </div>
    );
  }
}

export default MyProfilePage;
